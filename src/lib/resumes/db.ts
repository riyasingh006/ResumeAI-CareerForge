import Database from "better-sqlite3"
import { randomUUID, randomBytes } from "crypto"
import type { ResumeData, ATSScore, JobMatch } from "@/types"
import {
  extractSectionScores,
  type AnalyticsEventRecord,
  type SectionScore,
} from "@/lib/analytics/aggregator"
import type { ResumeListItem } from "./types"

let db: Database.Database | null = null

function getDb(): Database.Database {
  if (!db) {
    const dbPath = process.env.RESUMES_DB_PATH || process.env.ANALYTICS_DB_PATH || "./resume-analyzer.db"
    db = new Database(dbPath)
    db.pragma("journal_mode = WAL")
    db.pragma("busy_timeout = 5000")
    db.exec(`
      CREATE TABLE IF NOT EXISTS resumes (
        id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        file_name TEXT,
        raw_text TEXT,
        parsed_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        is_public INTEGER NOT NULL DEFAULT 0,
        share_token TEXT,
        PRIMARY KEY (id, user_id)
      )
    `)
    db.exec(`CREATE INDEX IF NOT EXISTS idx_resumes_user_date ON resumes(user_id, created_at DESC)`)
    for (const column of ["is_public INTEGER NOT NULL DEFAULT 0", "share_token TEXT"]) {
      try {
        db.exec(`ALTER TABLE resumes ADD COLUMN ${column}`)
      } catch {
        // column already exists on databases created with the newer schema
      }
    }
    db.exec(
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_resumes_share_token ON resumes(share_token) WHERE share_token IS NOT NULL`,
    )
    db.exec(`
      CREATE TABLE IF NOT EXISTS resume_analyses (
        id TEXT PRIMARY KEY,
        resume_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        ats_score_json TEXT NOT NULL,
        overall_score REAL NOT NULL,
        job_match_json TEXT,
        created_at TEXT NOT NULL
      )
    `)
    db.exec(`CREATE INDEX IF NOT EXISTS idx_resume_analyses_resume_date ON resume_analyses(resume_id, user_id, created_at DESC)`)
  }
  return db
}

export interface SaveAnalysisInput {
  userId: string
  resume: ResumeData
  atsScore: ATSScore
  jobMatch?: JobMatch | null
  createdAt?: Date
}

function upsertResume(database: Database.Database, input: { userId: string; resume: ResumeData; nowIso: string }): void {
  database
    .prepare(
      `INSERT INTO resumes (id, user_id, file_name, raw_text, parsed_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id, user_id) DO UPDATE SET
         file_name = excluded.file_name,
         raw_text = excluded.raw_text,
         parsed_json = excluded.parsed_json,
         updated_at = excluded.updated_at`,
    )
    .run(
      input.resume.id,
      input.userId,
      input.resume.fileName ?? null,
      input.resume.rawText ?? null,
      JSON.stringify(input.resume),
      input.nowIso,
      input.nowIso,
    )
}

/**
 * Persists the resume record and inserts a canonical analysis row.
 * The analysis stored is exactly the one the user was shown.
 */
export function saveAnalysis(input: SaveAnalysisInput): { resumeId: string; analysisId: string } {
  const database = getDb()
  const now = (input.createdAt ?? new Date()).toISOString()
  const analysisId = randomUUID()

  const tx = database.transaction(() => {
    upsertResume(database, { userId: input.userId, resume: input.resume, nowIso: now })
    database
      .prepare(
        `INSERT INTO resume_analyses (id, resume_id, user_id, ats_score_json, overall_score, job_match_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        analysisId,
        input.resume.id,
        input.userId,
        JSON.stringify(input.atsScore),
        Math.round(input.atsScore.overall),
        input.jobMatch ? JSON.stringify(input.jobMatch) : null,
        now,
      )
  })
  tx()

  return { resumeId: input.resume.id, analysisId }
}

export function getResume(userId: string, resumeId: string): ResumeData | null {
  const database = getDb()
  const row = database
    .prepare(`SELECT parsed_json FROM resumes WHERE id = ? AND user_id = ?`)
    .get(resumeId, userId) as { parsed_json: string } | undefined
  if (!row) return null
  try {
    return JSON.parse(row.parsed_json) as ResumeData
  } catch {
    return null
  }
}

export function listResumes(userId: string): ResumeListItem[] {
  const database = getDb()
  const rows = database
    .prepare(
      `SELECT r.id, r.file_name, r.created_at, r.updated_at, r.is_public, r.share_token,
              a.id AS analysis_id, a.overall_score, a.created_at AS analysis_created_at
       FROM resumes r
       LEFT JOIN resume_analyses a
         ON a.resume_id = r.id AND a.user_id = r.user_id
         AND a.id = (
           SELECT a2.id FROM resume_analyses a2
           WHERE a2.resume_id = r.id AND a2.user_id = r.user_id
           ORDER BY a2.created_at DESC, a2.rowid DESC LIMIT 1
         )
       WHERE r.user_id = ?
       ORDER BY COALESCE(a.created_at, r.created_at) DESC`,
    )
    .all(userId) as {
    id: string
    file_name: string | null
    created_at: string
    updated_at: string
    is_public: number
    share_token: string | null
    analysis_id: string | null
    overall_score: number | null
    analysis_created_at: string | null
  }[]

  return rows.map((row) => ({
    id: row.id,
    fileName: row.file_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isPublic: row.is_public === 1,
    shareToken: row.is_public === 1 ? row.share_token : null,
    latestAnalysis:
      row.analysis_id && row.overall_score !== null && row.analysis_created_at !== null
        ? { analysisId: row.analysis_id, overallScore: row.overall_score, createdAt: row.analysis_created_at }
        : null,
  }))
}

export interface StoredAnalysis {
  analysisId: string
  atsScore: ATSScore
  jobMatch: JobMatch | null
  createdAt: string
}

export interface LatestAnalysisResult {
  resume: ResumeData
  analysis: StoredAnalysis | null
}

export function getLatestAnalysis(userId: string, resumeId: string): LatestAnalysisResult | null {
  const database = getDb()
  const resumeRow = database
    .prepare(`SELECT parsed_json FROM resumes WHERE id = ? AND user_id = ?`)
    .get(resumeId, userId) as { parsed_json: string } | undefined
  if (!resumeRow) return null

  let resume: ResumeData
  try {
    resume = JSON.parse(resumeRow.parsed_json) as ResumeData
  } catch {
    return null
  }

  const analysisRow = database
    .prepare(
      `SELECT id, ats_score_json, job_match_json, created_at
       FROM resume_analyses
       WHERE resume_id = ? AND user_id = ?
       ORDER BY created_at DESC, rowid DESC LIMIT 1`,
    )
    .get(resumeId, userId) as { id: string; ats_score_json: string; job_match_json: string | null; created_at: string } | undefined

  if (!analysisRow) return { resume, analysis: null }

  return {
    resume,
    analysis: {
      analysisId: analysisRow.id,
      atsScore: JSON.parse(analysisRow.ats_score_json) as ATSScore,
      jobMatch: analysisRow.job_match_json ? (JSON.parse(analysisRow.job_match_json) as JobMatch) : null,
      createdAt: analysisRow.created_at,
    },
  }
}

export interface RecommendationSource {
  resume: ResumeData
  atsScore: ATSScore | null
  hasAnalysis: boolean
}

export function getRecommendationSource(userId: string, resumeId: string): RecommendationSource | null {
  const result = getLatestAnalysis(userId, resumeId)
  if (!result) return null
  if (!result.analysis) return { resume: result.resume, atsScore: null, hasAnalysis: false }
  return { resume: result.resume, atsScore: result.analysis.atsScore, hasAnalysis: true }
}

export function renameResumeRecord(userId: string, resumeId: string, fileName: string): boolean {
  const database = getDb()
  const result = database
    .prepare(`UPDATE resumes SET file_name = ?, updated_at = ? WHERE id = ? AND user_id = ?`)
    .run(fileName, new Date().toISOString(), resumeId, userId)
  return result.changes > 0
}

export function deleteResumeRecord(userId: string, resumeId: string): boolean {
  const database = getDb()
  const tx = database.transaction(() => {
    database.prepare(`DELETE FROM resume_analyses WHERE resume_id = ? AND user_id = ?`).run(resumeId, userId)
    try {
      database.prepare(`DELETE FROM resume_views WHERE resume_id = ? AND owner_id = ?`).run(resumeId, userId)
    } catch {
      // resume_views is created lazily by the analytics module.
    }
    const result = database.prepare(`DELETE FROM resumes WHERE id = ? AND user_id = ?`).run(resumeId, userId)
    return result.changes > 0
  })
  return tx()
}

const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,64}$/

export function isValidShareToken(token: unknown): token is string {
  return typeof token === "string" && SHARE_TOKEN_PATTERN.test(token)
}

function generateShareToken(): string {
  return randomBytes(24).toString("base64url")
}

export interface ResumeSharingState {
  isPublic: boolean
  shareToken: string | null
}

/**
 * Explicitly enables or disables public sharing for a resume the caller owns.
 * Resumes are private by default; a token is only generated on first enable.
 */
export function setResumeSharing(
  userId: string,
  resumeId: string,
  isPublic: boolean,
): ResumeSharingState | null {
  const database = getDb()
  const now = new Date().toISOString()

  if (isPublic) {
    const row = database
      .prepare(`SELECT share_token FROM resumes WHERE id = ? AND user_id = ?`)
      .get(resumeId, userId) as { share_token: string | null } | undefined
    if (!row) return null
    const token = row.share_token && isValidShareToken(row.share_token) ? row.share_token : generateShareToken()
    database
      .prepare(`UPDATE resumes SET is_public = 1, share_token = ?, updated_at = ? WHERE id = ? AND user_id = ?`)
      .run(token, now, resumeId, userId)
    return { isPublic: true, shareToken: token }
  }

  const result = database
    .prepare(`UPDATE resumes SET is_public = 0, updated_at = ? WHERE id = ? AND user_id = ?`)
    .run(now, resumeId, userId)
  if (result.changes === 0) return null
  return { isPublic: false, shareToken: null }
}

export interface SharedResume {
  resumeId: string
  ownerId: string
  resume: ResumeData
}

/**
 * Looks up a resume by its public share token. Only resumes explicitly marked
 * public resolve; private resumes are never exposed.
 */
export function getSharedResumeByToken(token: string): SharedResume | null {
  if (!isValidShareToken(token)) return null
  const database = getDb()
  const row = database
    .prepare(`SELECT id, user_id, parsed_json FROM resumes WHERE share_token = ? AND is_public = 1 LIMIT 1`)
    .get(token) as { id: string; user_id: string; parsed_json: string } | undefined
  if (!row) return null
  try {
    return { resumeId: row.id, ownerId: row.user_id, resume: JSON.parse(row.parsed_json) as ResumeData }
  } catch {
    return null
  }
}

/**
 * Returns the persisted analysis history for a user as analytics-ready records.
 * `resume_analyses` is the canonical store written by the analysis save path,
 * so analytics reflect real results even when legacy event capture is missed.
 */
export function getAnalysisHistory(
  userId: string,
  fromIso: string,
  toIsoExclusive: string,
): AnalyticsEventRecord[] {
  const database = getDb()
  const rows = database
    .prepare(
      `SELECT id, user_id, resume_id, ats_score_json, overall_score, created_at
       FROM resume_analyses
       WHERE user_id = ? AND created_at >= ? AND created_at < ?
       ORDER BY created_at ASC, rowid ASC`,
    )
    .all(userId, fromIso, toIsoExclusive) as {
    id: string
    user_id: string
    resume_id: string
    ats_score_json: string
    overall_score: number
    created_at: string
  }[]

  return rows.map((row) => {
    let sections: SectionScore[] | null = null
    try {
      const extracted = extractSectionScores(JSON.parse(row.ats_score_json) as ATSScore)
      sections = extracted.length > 0 ? extracted : null
    } catch {
      sections = null
    }
    const score = Number(row.overall_score)
    return {
      id: row.id,
      userId: row.user_id,
      resumeId: row.resume_id,
      score: Number.isFinite(score) ? score : null,
      sections,
      createdAt: row.created_at,
    }
  })
}

/** Test helper: close the shared connection so temp databases can be removed. */
export function closeDbForTests(): void {
  if (db) {
    db.close()
    db = null
  }
}
