import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDb, queryAll, queryOne, run, exec, lastInsertRowId } from './database.js'

const app = express()
const PORT = 3001
const JWT_SECRET = 'wolizbot-crm-secret-key-2024'

app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

function auth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ message: 'Non autorisé' })
  try {
    req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET)
    next()
  } catch { res.status(401).json({ message: 'Token invalide' }) }
}

function role(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Accès refusé' })
    next()
  }
}

// ========== AUTH ==========
app.post('/api/auth/register', (req, res) => {
  const db = getDb()
  const { name, email, password, role: r, parentId } = req.body
  if (queryOne(db, 'SELECT id FROM users WHERE email = ?', [email])) return res.status(400).json({ message: 'Email déjà utilisé' })
  const hashed = bcrypt.hashSync(password, 10)
  run(db, 'INSERT INTO users (name, email, password, role, parentId) VALUES (?, ?, ?, ?, ?)', [name, email, hashed, r || 'agent', parentId || null])
  const id = lastInsertRowId(db)
  const token = jwt.sign({ id, email, role: r || 'agent' }, JWT_SECRET, { expiresIn: '7d' })
  res.json({ token, user: { id, name, email, role: r || 'agent' } })
})

app.post('/api/auth/login', (req, res) => {
  const db = getDb()
  const { email, password } = req.body
  const user = queryOne(db, 'SELECT * FROM users WHERE email = ?', [email])
  if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ message: 'Identifiants incorrects' })
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, parentId: user.parentId } })
})

app.get('/api/auth/me', auth, (req, res) => {
  const db = getDb()
  const user = queryOne(db, 'SELECT id, name, email, role, parentId, created_at FROM users WHERE id = ?', [req.user.id])
  res.json(user)
})

// ========== LEADS ==========
app.get('/api/leads', auth, (req, res) => {
  const db = getDb()
  const { search, status, page = '0', limit = '10' } = req.query
  const offset = parseInt(page) * parseInt(limit)
  let where = ''
  const params = []

  if (req.user.role === 'agent') {
    where = 'WHERE l.ownerId = ?'
    params.push(req.user.id)
  } else if (req.user.role === 'manager') {
    const ids = queryAll(db, 'SELECT id FROM users WHERE parentId = ? OR id = ?', [req.user.id, req.user.id]).map(r => r.id)
    where = `WHERE l.ownerId IN (${ids.map(() => '?').join(',')})`
    params.push(...ids)
  }

  if (search) { where += where ? ' AND' : 'WHERE'; where += ' (l.name LIKE ? OR l.company LIKE ?)'; params.push(`%${search}%`, `%${search}%`) }
  if (status) { where += where ? ' AND' : 'WHERE'; where += ' l.status = ?'; params.push(status) }

  const countParams = [...params]
  const total = queryOne(db, `SELECT COUNT(*) as count FROM leads l ${where}`, countParams)?.count || 0

  params.push(parseInt(limit), offset)
  const leads = queryAll(db,
    `SELECT l.*, u.name as ownerName FROM leads l LEFT JOIN users u ON l.ownerId = u.id ${where} ORDER BY l.created_at DESC LIMIT ? OFFSET ?`,
    params
  )

  const enriched = leads.map(l => ({ ...l, owner: l.ownerName ? { name: l.ownerName } : undefined }))
  res.json({ leads: enriched, total })
})

app.get('/api/leads/:id', auth, (req, res) => {
  const db = getDb()
  const lead = queryOne(db, 'SELECT l.*, u.name as ownerName FROM leads l LEFT JOIN users u ON l.ownerId = u.id WHERE l.id = ?', [req.params.id])
  if (!lead) return res.status(404).json({ message: 'Non trouvé' })
  res.json({ ...lead, owner: lead.ownerName ? { name: lead.ownerName } : undefined })
})

app.post('/api/leads', auth, (req, res) => {
  const db = getDb()
  const { name, company, email, phone, status, notes } = req.body
  run(db, 'INSERT INTO leads (name, company, email, phone, status, ownerId, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, company || '', email || '', phone || '', status || 'inbox', req.user.id, notes || ''])
  const id = lastInsertRowId(db)
  const lead = queryOne(db, 'SELECT * FROM leads WHERE id = ?', [id])
  res.status(201).json(lead)
})

app.put('/api/leads/:id', auth, (req, res) => {
  const db = getDb()
  const existing = queryOne(db, 'SELECT * FROM leads WHERE id = ?', [req.params.id])
  if (!existing) return res.status(404).json({ message: 'Non trouvé' })
  const { name, company, email, phone, status, notes } = req.body
  run(db, 'UPDATE leads SET name=?, company=?, email=?, phone=?, status=?, notes=? WHERE id=?',
    [name || existing.name, company || existing.company, email || existing.email, phone || existing.phone, status || existing.status, notes !== undefined ? notes : existing.notes, req.params.id])
  const lead = queryOne(db, 'SELECT * FROM leads WHERE id = ?', [req.params.id])
  res.json(lead)
})

app.delete('/api/leads/:id', auth, (req, res) => {
  const db = getDb()
  run(db, 'DELETE FROM leads WHERE id = ?', [req.params.id])
  res.json({ message: 'Supprimé' })
})

app.post('/api/leads/bulk-delete', auth, (req, res) => {
  const db = getDb()
  const { ids } = req.body
  ids.forEach(id => run(db, 'DELETE FROM leads WHERE id = ?', [id]))
  res.json({ message: `${ids.length} supprimé(s)` })
})

app.put('/api/leads/bulk-status', auth, (req, res) => {
  const db = getDb()
  const { ids, status } = req.body
  ids.forEach(id => run(db, 'UPDATE leads SET status = ? WHERE id = ?', [status, id]))
  res.json({ message: `${ids.length} mis à jour` })
})

// ========== DASHBOARD ==========
app.get('/api/dashboard/stats', auth, (req, res) => {
  const db = getDb()
  let where = ''
  const params = []

  if (req.user.role === 'agent') {
    where = 'WHERE ownerId = ?'
    params.push(req.user.id)
  } else if (req.user.role === 'manager') {
    const ids = queryAll(db, 'SELECT id FROM users WHERE parentId = ? OR id = ?', [req.user.id, req.user.id]).map(r => r.id)
    where = `WHERE ownerId IN (${ids.map(() => '?').join(',')})`
    params.push(...ids)
  }

  const p = params
  const totalLeads = queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}`, p)?.c || 0
  const convertedLeads = queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}${where ? ' AND' : ' WHERE'} status='converted'`, p)?.c || 0
  const hotLeads = queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}${where ? ' AND' : ' WHERE'} status IN ('followup','qualified')`, p)?.c || 0
  const newThisMonth = queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}${where ? ' AND' : ' WHERE'} substr(created_at,1,7) = substr('now',1,7)`, p)?.c || 0

  const statusDistribution = [
    { name: 'Boîte de réception', value: queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}${where ? ' AND' : ' WHERE'} status='inbox'`, p)?.c || 0, color: '#6366f1' },
    { name: 'En suivi', value: queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}${where ? ' AND' : ' WHERE'} status='followup'`, p)?.c || 0, color: '#f59e0b' },
    { name: 'Qualifié', value: queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}${where ? ' AND' : ' WHERE'} status='qualified'`, p)?.c || 0, color: '#3b82f6' },
    { name: 'Converti', value: queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}${where ? ' AND' : ' WHERE'} status='converted'`, p)?.c || 0, color: '#10b981' },
  ]

  const months = ['janv','févr','mars','avr','mai','juin','juil','août','sept','oct','nov','déc']
  const monthlyData = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i)
    const ym = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
    const c = queryOne(db, `SELECT COUNT(*) as c FROM leads ${where}${where ? ' AND' : ' WHERE'} substr(created_at,1,7) = ?`, [...p, ym])?.c || 0
    monthlyData.push({ name: months[d.getMonth()], value: c })
  }

  const recentLeads = queryAll(db, `SELECT l.*, u.name as ownerName FROM leads l LEFT JOIN users u ON l.ownerId = u.id ${where} ORDER BY l.created_at DESC LIMIT 5`, p)

  res.json({
    kpis: { totalLeads, convertedLeads, conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0, hotLeads, newThisMonth },
    monthlyData, statusDistribution, recentLeads
  })
})

// ========== USERS ==========
app.get('/api/users', auth, (req, res) => {
  const db = getDb()
  let users
  if (req.user.role === 'admin') {
    users = queryAll(db, 'SELECT id, name, email, role, parentId, created_at FROM users ORDER BY created_at DESC')
  } else if (req.user.role === 'manager') {
    const ids = queryAll(db, 'SELECT id FROM users WHERE parentId = ?', [req.user.id]).map(r => r.id)
    users = queryAll(db, `SELECT id, name, email, role, parentId, created_at FROM users WHERE id IN (${[req.user.id, ...ids].map(() => '?').join(',')}) ORDER BY created_at DESC`, [req.user.id, ...ids])
  } else {
    users = queryAll(db, 'SELECT id, name, email, role, parentId, created_at FROM users WHERE id = ?', [req.user.id])
  }
  res.json(users)
})

app.post('/api/users', auth, role('admin', 'manager'), (req, res) => {
  const db = getDb()
  const { name, email, password, role: r, parentId } = req.body
  if (queryOne(db, 'SELECT id FROM users WHERE email = ?', [email])) return res.status(400).json({ message: 'Email déjà utilisé' })
  const hashed = bcrypt.hashSync(password || 'password123', 10)
  run(db, 'INSERT INTO users (name, email, password, role, parentId) VALUES (?, ?, ?, ?, ?)', [name, email, hashed, r || 'agent', parentId || req.user.id])
  const id = lastInsertRowId(db)
  res.status(201).json(queryOne(db, 'SELECT id, name, email, role, parentId, created_at FROM users WHERE id = ?', [id]))
})

app.put('/api/users/:id', auth, role('admin', 'manager'), (req, res) => {
  const db = getDb()
  const { name, email, role: r } = req.body
  run(db, 'UPDATE users SET name=?, email=?, role=? WHERE id=?', [name, email, r, req.params.id])
  res.json(queryOne(db, 'SELECT id, name, email, role, parentId, created_at FROM users WHERE id = ?', [req.params.id]))
})

app.delete('/api/users/:id', auth, role('admin'), (req, res) => {
  if (parseInt(req.params.id) === req.user.id) return res.status(400).json({ message: 'Auto-suppression impossible' })
  run(db, 'DELETE FROM users WHERE id = ?', [req.params.id])
  res.json({ message: 'Supprimé' })
})

// ========== INTERACTIONS ==========
app.get('/api/interactions/:leadId', auth, (req, res) => {
  const db = getDb()
  res.json(queryAll(db, 'SELECT * FROM interactions WHERE leadId = ? ORDER BY created_at DESC', [req.params.leadId]))
})

app.post('/api/interactions', auth, (req, res) => {
  const db = getDb()
  const { leadId, content } = req.body
  run(db, 'INSERT INTO interactions (leadId, content) VALUES (?, ?)', [leadId, content])
  const id = lastInsertRowId(db)
  res.status(201).json(queryOne(db, 'SELECT * FROM interactions WHERE id = ?', [id]))
})

app.listen(PORT, () => console.log(`🚀 API on http://localhost:${PORT}`))
