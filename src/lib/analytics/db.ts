import Database from "better-sqlite3"
import { randomUUID } from "crypto"
import type { AnalyticsEventRecord, SectionScore } from "./aggregator"

let db: Database.Database | null = null

function getDb(): Database.Database {
  if (!db) {
    const dbPath = process.env.ANALYTICS_DB_PATH || "./resume-analyzer.db"
    db = new Database(dbPath)
    db.pragma("busy_timeout = 5000")
    db.exec(`
      CREATE TABLE IF NOT EXISTS analytics_events (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        type TEXT NOT NULL,
        score REAL,
        sections TEXT,
        created_at TEXT NOT NULL
      )
    `)
    db.exec(`CREATE INDEX IF NOT EXISTS idx_analytics_events_user_date ON analytics_events(user_id, created_at)`)
    for (const column of ["resume_id TEXT", "file_name TEXT"]) {
      try {
        db.exec(`ALTER TABLE analytics_events ADD COLUMN ${column}`)
      } catch {
        // column already exists on databases created with the newer schema
      }
    }
    db.exec(`
      CREATE TABLE IF NOT EXISTS resume_views (
        id TEXT PRIMARY KEY,
        resume_id TEXT NOT NULL,
        owner_id TEXT NOT NULL,
        visitor_hash TEXT NOT NULL,
        view_day TEXT NOT NULL,
        viewed_at TEXT NOT NULL
      )
    `)
    db.exec(
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_resume_views_unique ON resume_views(resume_id, visitor_hash, view_day)`,
    )
    db.exec(`CREATE INDEX IF NOT EXISTS idx_resume_views_owner ON resume_views(owner_id, viewed_at)`)
  }
  return db
}

export interface RecordAnalysisEventInput {
  userId: string
  score: number
  sections: SectionScore[]
  resumeId?: string | null
  fileName?: string | null
  createdAt?: Date
}

export function recordAnalysisEvent(input: RecordAnalysisEventInput): void {
  const database = getDb()
  database
    .prepare(
      `INSERT INTO analytics_events (id, user_id, type, score, sections, created_at, resume_id, file_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      randomUUID(),
      input.userId,
      "ats_analysis",
      input.score,
      JSON.stringify(input.sections),
      (input.createdAt ?? new Date()).toISOString(),
      input.resumeId ?? null,
      input.fileName ?? null,
    )
}

export function getAnalysisEvents(userId: string, fromIso: string, toIsoExclusive: string): AnalyticsEventRecord[] {
  const database = getDb()
  const rows = database
    .prepare(
      `SELECT id, user_id, score, sections, created_at, resume_id
       FROM analytics_events
       WHERE user_id = ? AND created_at >= ? AND created_at < ?
       ORDER BY created_at ASC, rowid ASC`,
    )
    .all(userId, fromIso, toIsoExclusive) as {
    id: string
    user_id: string
    score: number | null
    sections: string | null
    created_at: string
    resume_id: string | null
  }[]

  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    score: row.score === null ? null : Number(row.score),
    sections: row.sections ? (JSON.parse(row.sections) as SectionScore[]) : null,
    createdAt: row.created_at,
    resumeId: row.resume_id,
  }))
}

export interface RecordResumeViewInput {
  resumeId: string
  ownerId: string
  visitorHash: string
  viewDay: string
  viewedAt?: Date
}

/**
 * Records a legitimate public resume view. The unique
 * (resume_id, visitor_hash, view_day) constraint means repeated refreshes by
 * the same visitor on the same day are silently ignored. Returns true only
 * when a new view row was actually created.
 */
export function recordResumeView(input: RecordResumeViewInput): boolean {
  const database = getDb()
  const result = database
    .prepare(
      `INSERT OR IGNORE INTO resume_views (id, resume_id, owner_id, visitor_hash, view_day, viewed_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      randomUUID(),
      input.resumeId,
      input.ownerId,
      input.visitorHash,
      input.viewDay,
      (input.viewedAt ?? new Date()).toISOString(),
    )
  return result.changes > 0
}

export function countResumeViews(ownerId: string): number {
  const database = getDb()
  const row = database
    .prepare(`SELECT COUNT(*) AS c FROM resume_views WHERE owner_id = ?`)
    .get(ownerId) as { c: number }
  return Number(row?.c) || 0
}

/** Test helper: close the shared connection so temp databases can be removed. */
export function closeDbForTests(): void {
  if (db) {
    db.close()
    db = null
  }
}
