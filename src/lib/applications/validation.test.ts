import { describe, it, expect } from "vitest"
import {
  normalizeApplicationDate,
  validateCreateApplication,
  validateUpdateApplication,
} from "./validation"

describe("normalizeApplicationDate", () => {
  it("accepts valid YYYY-MM-DD calendar dates", () => {
    expect(normalizeApplicationDate("2026-03-05")).toBe("2026-03-05")
    expect(normalizeApplicationDate("2026-02-28")).toBe("2026-02-28")
  })

  it("uses the date portion of an ISO datetime", () => {
    expect(normalizeApplicationDate("2026-03-05T22:15:00.000Z")).toBe("2026-03-05")
  })

  it("rejects impossible or malformed dates", () => {
    expect(normalizeApplicationDate("2026-02-30")).toBeNull()
    expect(normalizeApplicationDate("2026-13-01")).toBeNull()
    expect(normalizeApplicationDate("March 5, 2026")).toBeNull()
    expect(normalizeApplicationDate("")).toBeNull()
    expect(normalizeApplicationDate(null)).toBeNull()
  })
})

describe("validateCreateApplication", () => {
  it("trims text fields and normalizes optional values", () => {
    const result = validateCreateApplication({
      companyName: "  Acme Inc.  ",
      jobRole: "  Frontend Developer ",
      applicationDate: "2026-03-05",
      location: "  Remote ",
      jobUrl: "https://example.com/jobs/1",
      notes: "  Follow up Friday ",
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value).toMatchObject({
      companyName: "Acme Inc.",
      jobRole: "Frontend Developer",
      applicationDate: "2026-03-05",
      location: "Remote",
      jobUrl: "https://example.com/jobs/1",
      currentStatus: "applied",
      notes: "Follow up Friday",
    })
  })

  it("rejects missing company, role, or date", () => {
    expect(validateCreateApplication({ jobRole: "Dev", applicationDate: "2026-03-05" }).ok).toBe(false)
    expect(validateCreateApplication({ companyName: "Acme", applicationDate: "2026-03-05" }).ok).toBe(false)
    expect(validateCreateApplication({ companyName: "Acme", jobRole: "Dev", applicationDate: "nope" }).ok).toBe(false)
  })

  it("rejects invalid status and non-http URLs", () => {
    const base = { companyName: "Acme", jobRole: "Dev", applicationDate: "2026-03-05" }
    expect(validateCreateApplication({ ...base, currentStatus: "hired" }).ok).toBe(false)
    expect(validateCreateApplication({ ...base, jobUrl: "javascript:alert(1)" }).ok).toBe(false)
    expect(validateCreateApplication({ ...base, jobUrl: "not a url" }).ok).toBe(false)
  })
})

describe("validateUpdateApplication", () => {
  it("accepts partial updates", () => {
    const result = validateUpdateApplication({ currentStatus: "interview" })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value).toEqual({ currentStatus: "interview" })
  })

  it("rejects an empty update", () => {
    expect(validateUpdateApplication({}).ok).toBe(false)
  })

  it("rejects invalid values in otherwise valid patches", () => {
    expect(validateUpdateApplication({ applicationDate: "2026-02-31" }).ok).toBe(false)
    expect(validateUpdateApplication({ companyName: "   " }).ok).toBe(false)
    expect(validateUpdateApplication({ jobUrl: "ftp://example.com" }).ok).toBe(false)
  })
})
