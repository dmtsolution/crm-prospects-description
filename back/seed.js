import { getDb, exec, run, lastInsertRowId } from './database.js'
import bcrypt from 'bcryptjs'

// Create tables
const db = getDb()

exec(db, `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'agent',
    parentId INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'inbox',
    ownerId INTEGER,
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS interactions (
    id INTEGER PRIMARY KEY,
    leadId INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`)

// Clear existing data
exec(db, 'DELETE FROM interactions')
exec(db, 'DELETE FROM leads')
exec(db, 'DELETE FROM users')

const hash = bcrypt.hashSync('admin', 10)

function insUser(name, email, pw, role, parentId) {
  run(db, 'INSERT INTO users (name, email, password, role, parentId) VALUES (?, ?, ?, ?, ?)', [name, email, pw, role, parentId])
  return lastInsertRowId(db)
}

function insLead(name, company, email, phone, status, ownerId, notes, created_at) {
  run(db, 'INSERT INTO leads (name, company, email, phone, status, ownerId, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [name, company, email, phone, status, ownerId, notes, created_at])
  return lastInsertRowId(db)
}

function insInteraction(leadId, content, created_at) {
  run(db, 'INSERT INTO interactions (leadId, content, created_at) VALUES (?, ?, ?)', [leadId, content, created_at])
}

const adminId = insUser('Admin Principal', 'admin@demo.com', hash, 'admin', null)
const m1 = insUser('Marie Manager', 'marie@demo.com', hash, 'manager', adminId)
const m2 = insUser('Paul Manager', 'paul@demo.com', hash, 'manager', adminId)
const a1 = insUser('Jean Agent', 'jean@demo.com', hash, 'agent', m1)
const a2 = insUser('Sophie Agent', 'sophie@demo.com', hash, 'agent', m1)
const a3 = insUser('Lucas Agent', 'lucas@demo.com', hash, 'agent', m2)

const l1 = insLead('Alice Martin', 'TechVision', 'alice@techvision.fr', '0612345678', 'inbox', a1, 'Intéressée par notre offre premium', '2024-01-15')
const l2 = insLead('Bob Dupont', 'DataFlow', 'bob@dataflow.io', '0623456789', 'followup', a1, 'À rappeler la semaine prochaine', '2024-01-20')
const l3 = insLead('Claire Leroy', 'CloudNine', 'claire@cloudnine.com', '0634567890', 'qualified', a2, 'Budget validé, en attente de signature', '2024-02-01')
const l4 = insLead('David Moreau', 'InnoSoft', 'david@innosoft.fr', '0645678901', 'converted', a2, 'Contrat signé !', '2024-02-10')
const l5 = insLead('Emma Bernard', 'WebCraft', 'emma@webcraft.io', '0656789012', 'inbox', a3, 'Premier contact via le site web', '2024-02-15')
const l6 = insLead('François Petit', 'AppWorks', 'francois@appworks.com', '0667890123', 'followup', a3, 'Demande de démo envoyée', '2024-03-01')
const l7 = insLead('Gisèle Roux', 'NetSphere', 'giselle@netsphere.fr', '0678901234', 'qualified', a1, 'Très intéressée, meeting prévu', '2024-03-05')
const l8 = insLead('Hugo Lambert', 'CodeBase', 'hugo@codebase.io', '0689012345', 'inbox', a2, '', '2024-03-10')
const l9 = insLead('Isabelle Faure', 'DevStudio', 'isabelle@devstudio.com', '0690123456', 'converted', a3, 'Projet lancé avec succès', '2024-03-15')
const l10 = insLead('Julien Mercier', 'PixelArt', 'julien@pixelart.fr', '0601234567', 'followup', a1, 'En négociation', '2024-03-20')
const l11 = insLead('Karine Blanc', 'SoftLine', 'karine@softline.io', '0611223344', 'inbox', a2, 'Contact LinkedIn', '2024-04-01')
const l12 = insLead('Laurent Girard', 'DataMind', 'laurent@datamind.com', '0622334455', 'qualified', a3, 'Prêt à signer', '2024-04-05')
const l13 = insLead('Manon Lefebvre', 'TechStart', 'manon@techstart.fr', '0633445566', 'followup', a1, 'En attente de décision', '2024-04-10')
const l14 = insLead('Nicolas Simon', 'CloudBase', 'nicolas@cloudbase.io', '0644556677', 'converted', a2, 'Client fidèle', '2024-04-15')
const l15 = insLead('Olivia Laurent', 'WebFlow', 'olivia@webflow.com', '0655667788', 'inbox', a3, 'Nouveau lead du salon', '2024-04-20')

insInteraction(l1, 'Premier contact par email', '2024-01-15')
insInteraction(l1, 'Appel de qualification effectué', '2024-01-18')
insInteraction(l2, 'Envoi de la proposition commerciale', '2024-01-22')

console.log('✅ Database seeded!')
console.log('   6 users | 15 leads | 3 interactions')
