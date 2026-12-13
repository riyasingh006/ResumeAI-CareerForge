import Database from "better-sqlite3"

const db = new Database("./resume-analyzer.db")
const columns = db.prepare("PRAGMA table_info(user)").all() as Array<{ name: string }>
const existing = columns.map((c) => c.name)

const migrations: Array<{ name: string; sql: string }> = [
  { name: "theme", sql: "ALTER TABLE user ADD COLUMN theme TEXT DEFAULT 'system'" },
  { name: "language", sql: "ALTER TABLE user ADD COLUMN language TEXT DEFAULT 'en'" },
  { name: "emailNotifications", sql: "ALTER TABLE user ADD COLUMN emailNotifications INTEGER DEFAULT 1" },
  { name: "atsScoreAlerts", sql: "ALTER TABLE user ADD COLUMN atsScoreAlerts INTEGER DEFAULT 1" },
  { name: "weeklyDigest", sql: "ALTER TABLE user ADD COLUMN weeklyDigest INTEGER DEFAULT 1" },
  { name: "profileVisibility", sql: "ALTER TABLE user ADD COLUMN profileVisibility TEXT DEFAULT 'public'" },
  { name: "resumeSharing", sql: "ALTER TABLE user ADD COLUMN resumeSharing INTEGER DEFAULT 1" },
  { name: "openaiKey", sql: "ALTER TABLE user ADD COLUMN openaiKey TEXT DEFAULT ''" },
  { name: "geminiKey", sql: "ALTER TABLE user ADD COLUMN geminiKey TEXT DEFAULT ''" },
]

for (const m of migrations) {
  if (!existing.includes(m.name)) {
    db.exec(m.sql)
    console.log(`✓ Added column: ${m.name}`)
  } else {
    console.log(`- Already exists: ${m.name}`)
  }
}

db.close()
console.log("Settings migration complete.")
