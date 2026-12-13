import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  type JobApplicationInput,
} from "./types"

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string }

const MAX_COMPANY = 200
const MAX_ROLE = 200
const MAX_LOCATION = 200
const MAX_URL = 2000
const MAX_NOTES = 2000

export function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return typeof value === "string" && (APPLICATION_STATUSES as readonly string[]).includes(value)
}

/**
 * Normalizes a calendar date to YYYY-MM-DD. Accepts a date-only string or an
 * ISO datetime (whose date portion is used). Returns null for invalid dates so
 * callers never persist ambiguous/off-by-timezone instants.
 */
export function normalizeApplicationDate(value: unknown): string | null {
  if (typeof value !== "string") return null
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utc = new Date(Date.UTC(year, month - 1, day))
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null
  }
  return `${match[1]}-${match[2]}-${match[3]}`
}

function cleanOptionalString(value: unknown, max: number): { ok: true; value: string | null } | { ok: false } {
  if (value === undefined || value === null) return { ok: true, value: null }
  if (typeof value !== "string") return { ok: false }
  const trimmed = value.trim()
  if (trimmed.length === 0) return { ok: true, value: null }
  if (trimmed.length > max) return { ok: false }
  return { ok: true, value: trimmed }
}

function cleanRequiredString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > max) return null
  return trimmed
}

function cleanJobUrl(value: unknown): { ok: true; value: string | null } | { ok: false } {
  const base = cleanOptionalString(value, MAX_URL)
  if (!base.ok) return { ok: false }
  if (base.value === null) return { ok: true, value: null }
  try {
    const url = new URL(base.value)
    if (url.protocol !== "http:" && url.protocol !== "https:") return { ok: false }
    return { ok: true, value: url.toString() }
  } catch {
    return { ok: false }
  }
}

export function validateCreateApplication(body: unknown): ValidationResult<JobApplicationInput> {
  if (typeof body !== "object" || body === null) {
    return { ok: false, error: "Request body must be an object." }
  }
  const record = body as Record<string, unknown>

  const companyName = cleanRequiredString(record.companyName, MAX_COMPANY)
  if (!companyName) {
    return { ok: false, error: `companyName is required (1-${MAX_COMPANY} characters).` }
  }

  const jobRole = cleanRequiredString(record.jobRole, MAX_ROLE)
  if (!jobRole) {
    return { ok: false, error: `jobRole is required (1-${MAX_ROLE} characters).` }
  }

  const applicationDate = normalizeApplicationDate(record.applicationDate)
  if (!applicationDate) {
    return { ok: false, error: "applicationDate must be a valid date (YYYY-MM-DD)." }
  }

  const status = record.currentStatus ?? record.status ?? "applied"
  if (!isApplicationStatus(status)) {
    return { ok: false, error: "currentStatus is invalid." }
  }

  const location = cleanOptionalString(record.location, MAX_LOCATION)
  if (!location.ok) return { ok: false, error: `location must be at most ${MAX_LOCATION} characters.` }

  const jobUrl = cleanJobUrl(record.jobUrl)
  if (!jobUrl.ok) return { ok: false, error: "jobUrl must be a valid http(s) URL." }

  const notes = cleanOptionalString(record.notes, MAX_NOTES)
  if (!notes.ok) return { ok: false, error: `notes must be at most ${MAX_NOTES} characters.` }

  return {
    ok: true,
    value: {
      companyName,
      jobRole,
      applicationDate,
      location: location.value,
      jobUrl: jobUrl.value,
      currentStatus: status,
      notes: notes.value,
    },
  }
}

export function validateUpdateApplication(
  body: unknown,
): ValidationResult<Partial<JobApplicationInput>> {
  if (typeof body !== "object" || body === null) {
    return { ok: false, error: "Request body must be an object." }
  }
  const record = body as Record<string, unknown>
  const patch: Partial<JobApplicationInput> = {}
  let provided = 0

  if (record.companyName !== undefined) {
    const companyName = cleanRequiredString(record.companyName, MAX_COMPANY)
    if (!companyName) return { ok: false, error: `companyName must be 1-${MAX_COMPANY} characters.` }
    patch.companyName = companyName
    provided += 1
  }

  if (record.jobRole !== undefined) {
    const jobRole = cleanRequiredString(record.jobRole, MAX_ROLE)
    if (!jobRole) return { ok: false, error: `jobRole must be 1-${MAX_ROLE} characters.` }
    patch.jobRole = jobRole
    provided += 1
  }

  if (record.applicationDate !== undefined) {
    const applicationDate = normalizeApplicationDate(record.applicationDate)
    if (!applicationDate) return { ok: false, error: "applicationDate must be a valid date (YYYY-MM-DD)." }
    patch.applicationDate = applicationDate
    provided += 1
  }

  if (record.currentStatus !== undefined || record.status !== undefined) {
    const status = record.currentStatus ?? record.status
    if (!isApplicationStatus(status)) return { ok: false, error: "currentStatus is invalid." }
    patch.currentStatus = status
    provided += 1
  }

  if (record.location !== undefined) {
    const location = cleanOptionalString(record.location, MAX_LOCATION)
    if (!location.ok) return { ok: false, error: `location must be at most ${MAX_LOCATION} characters.` }
    patch.location = location.value
    provided += 1
  }

  if (record.jobUrl !== undefined) {
    const jobUrl = cleanJobUrl(record.jobUrl)
    if (!jobUrl.ok) return { ok: false, error: "jobUrl must be a valid http(s) URL." }
    patch.jobUrl = jobUrl.value
    provided += 1
  }

  if (record.notes !== undefined) {
    const notes = cleanOptionalString(record.notes, MAX_NOTES)
    if (!notes.ok) return { ok: false, error: `notes must be at most ${MAX_NOTES} characters.` }
    patch.notes = notes.value
    provided += 1
  }

  if (provided === 0) {
    return { ok: false, error: "No valid fields to update." }
  }

  return { ok: true, value: patch }
}
