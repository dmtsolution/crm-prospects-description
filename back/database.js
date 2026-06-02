import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DB_PATH = join(__dirname, 'crm.db')

const { default: initSqlJs } = await import('sql.js')
const SQL = await initSqlJs()

function loadOrCreateDb() {
  if (existsSync(DB_PATH)) {
    const data = readFileSync(DB_PATH)
    return new SQL.Database(data)
  }
  return new SQL.Database()
}

function saveDb(db) {
  const data = db.export()
  writeFileSync(DB_PATH, Buffer.from(data))
}

export function getDb() {
  return loadOrCreateDb()
}

export function queryAll(db, sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const columns = stmt.getColumnNames()
  const results = []
  while (stmt.step()) {
    const row = stmt.get()
    const obj = {}
    columns.forEach((col, i) => { obj[col] = row[i] })
    results.push(obj)
  }
  stmt.free()
  return results
}

export function queryOne(db, sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const columns = stmt.getColumnNames()
  if (stmt.step()) {
    const row = stmt.get()
    const obj = {}
    columns.forEach((col, i) => { obj[col] = row[i] })
    stmt.free()
    return obj
  }
  stmt.free()
  return null
}

export function run(db, sql, params = []) {
  db.run(sql, params)
  saveDb(db)
}

export function exec(db, sql) {
  db.run(sql)
  saveDb(db)
}

export function lastInsertRowId(db) {
  const result = db.exec('SELECT last_insert_rowid() as id')
  return result[0].values[0][0]
}
