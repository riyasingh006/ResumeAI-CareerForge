import Database from "better-sqlite3"
import { randomUUID } from "crypto"
import type {
  ApplicationStatus,
  JobApplicationInput,
  JobApplicationRecord,
} from "./types"

let db: Database.Database | null = null

function getDb(): Database.Database {
  if (!db) {
    const dbPath =
      process.env.APPLICATIONS_DB_PATH ||
      process.env.RESUMES_DB_PATH ||
      process.env.ANALYTICS_DB_PATH ||
      "./resume-analyzer.db"
    db = new Database(dbPath)
    db.pragma("journal_mode = WAL")
    db.pragma("busy_timeout = 5000")
    db.pragma("foreign_keys = ON")
    db.exec(`
      CREATE TABLE IF NOT EXISTS job_applications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        company_name TEXT NOT NULL,
        job_role TEXT NOT NULL,
        application_date TEXT NOT NULL,
        location TEXT,
        job_url TEXT,
        current_status TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `)
    db.exec(`CREATE INDEX IF NOT EXISTS idx_job_applications_user_date ON job_applications(user_id, application_date DESC)`)
    db.exec(`
      CREATE TABLE IF NOT EXISTS job_application_status_history (
        id TEXT PRIMARY KEY,
        application_id TEXT NOT NULL,
        previous_status TEXT,
        new_status TEXT NOT NULL,
        changed_at TEXT NOT NULL,
        FOREIGN KEY (application_id) REFERENCES job_applications(id) ON DELETE CASCADE
      )
    `)
    db.exec(`CREATE INDEX IF NOT EXISTS idx_app_status_history_app ON job_application_status_history(application_id, changed_at)`)
  }
  return db
}

interface ApplicationRow {
  id: string
  user_id: string
  company_name: string
  job_role: string
  application_date: string
  location: string | null
  job_url: string | null
  current_status: ApplicationStatus
  notes: string | null
  created_at: string
  updated_at: string
  reached_interview: number
}

function mapRow(row: ApplicationRow): JobApplicationRecord {
  return {
    id: row.id,
    companyName: row.company_name,
    jobRole: row.job_role,
    applicationDate: row.application_date,
    location: row.location,
    jobUrl: row.job_url,
    currentStatus: row.current_status,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    reachedInterview: row.reached_interview === 1,
  }
}

const SELECT_WITH_REACHED = `
  SELECT a.id, a.user_id, a.company_name, a.job_role, a.application_date, a.location,
         a.job_url, a.current_status, a.notes, a.created_at, a.updated_at,
         EXISTS(
           SELECT 1 FROM job_application_status_history h
           WHERE h.application_id = a.id AND h.new_status = 'interview'
         ) AS reached_interview
  FROM job_applications a
`

export function createApplication(userId: string, input: JobApplicationInput): JobApplicationRecord {
  const database = getDb()
  const now = new Date().toISOString()
  const id = randomUUID()

  const tx = database.transaction(() => {
    database
      .prepare(
        `INSERT INTO job_applications
           (id, user_id, company_name, job_role, application_date, location, job_url, current_status, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        userId,
        input.companyName,
        input.jobRole,
        input.applicationDate,
        input.location,
        input.jobUrl,
        input.currentStatus,
        input.notes,
        now,
        now,
      )
    database
      .prepare(
        `INSERT INTO job_application_status_history (id, application_id, previous_status, new_status, changed_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(randomUUID(), id, null, input.currentStatus, now)
  })
  tx()

  const created = getApplication(userId, id)
  if (!created) throw new Error("Failed to create application")
  return created
}

export function listApplications(userId: string): JobApplicationRecord[] {
  const database = getDb()
  const rows = database
    .prepare(`${SELECT_WITH_REACHED} WHERE a.user_id = ? ORDER BY a.application_date DESC, a.created_at DESC`)
    .all(userId) as ApplicationRow[]
  return rows.map(mapRow)
}

export function getApplication(userId: string, id: string): JobApplicationRecord | null {
  const database = getDb()
  const row = database
    .prepare(`${SELECT_WITH_REACHED} WHERE a.user_id = ? AND a.id = ?`)
    .get(userId, id) as ApplicationRow | undefined
  return row ? mapRow(row) : null
}

export function updateApplication(
  userId: string,
  id: string,
  patch: Partial<JobApplicationInput>,
): JobApplicationRecord | null {
  const database = getDb()
  const existing = database
    .prepare(`SELECT * FROM job_applications WHERE id = ? AND user_id = ?`)
    .get(id, userId) as
    | {
        company_name: string
        job_role: string
        application_date: string
        location: string | null
        job_url: string | null
        current_status: ApplicationStatus
        notes: string | null
      }
    | undefined
  if (!existing) return null

  const next = {
    company_name: patch.companyName ?? existing.company_name,
    job_role: patch.jobRole ?? existing.job_role,
    application_date: patch.applicationDate ?? existing.application_date,
    location: patch.location !== undefined ? patch.location : existing.location,
    job_url: patch.jobUrl !== undefined ? patch.jobUrl : existing.job_url,
    current_status: patch.currentStatus ?? existing.current_status,
    notes: patch.notes !== undefined ? patch.notes : existing.notes,
  }
  const statusChanged = next.current_status !== existing.current_status
  const now = new Date().toISOString()

  const tx = database.transaction(() => {
    database
      .prepare(
        `UPDATE job_applications
         SET company_name = ?, job_role = ?, application_date = ?, location = ?, job_url = ?,
             current_status = ?, notes = ?, updated_at = ?
         WHERE id = ? AND user_id = ?`,
      )
      .run(
        next.company_name,
        next.job_role,
        next.application_date,
        next.location,
        next.job_url,
        next.current_status,
        next.notes,
        now,
        id,
        userId,
      )
    if (statusChanged) {
      database
        .prepare(
          `INSERT INTO job_application_status_history (id, application_id, previous_status, new_status, changed_at)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .run(randomUUID(), id, existing.current_status, next.current_status, now)
    }
  })
  tx()

  return getApplication(userId, id)
}

export function deleteApplication(userId: string, id: string): boolean {
  const database = getDb()
  const owned = database
    .prepare(`SELECT id FROM job_applications WHERE id = ? AND user_id = ?`)
    .get(id, userId)
  if (!owned) return false

  const tx = database.transaction(() => {
    database.prepare(`DELETE FROM job_application_status_history WHERE application_id = ?`).run(id)
    database.prepare(`DELETE FROM job_applications WHERE id = ? AND user_id = ?`).run(id, userId)
  })
  tx()
  return true
}

/** Test helper: close the shared connection so temp databases can be removed. */
export function closeDbForTests(): void {
  if (db) {
    db.close()
    db = null
  }
}
