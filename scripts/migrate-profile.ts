import Database from "better-sqlite3"

const db = new Database("./resume-analyzer.db")

const columns = db.prepare("PRAGMA table_info(user)").all() as Array<{ name: string }>
const existingColumns = columns.map((c) => c.name)

const migrations: Array<{ name: string; sql: string }> = [
  { name: "username", sql: 'ALTER TABLE user ADD COLUMN username TEXT DEFAULT ""' },
  { name: "bio", sql: 'ALTER TABLE user ADD COLUMN bio TEXT DEFAULT ""' },
  { name: "phone", sql: 'ALTER TABLE user ADD COLUMN phone TEXT DEFAULT ""' },
  { name: "location", sql: 'ALTER TABLE user ADD COLUMN location TEXT DEFAULT ""' },
]

for (const m of migrations) {
  if (!existingColumns.includes(m.name)) {
    db.exec(m.sql)
    console.log(`✓ Added column: ${m.name}`)
  } else {
    console.log(`- Column already exists: ${m.name}`)
  }
}

db.close()
console.log("Migration complete.")
