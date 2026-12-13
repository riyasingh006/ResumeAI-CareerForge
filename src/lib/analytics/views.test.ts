import { describe, it, expect, beforeAll, afterAll } from "vitest"
import {
  buildVisitorFingerprint,
  extractClientIp,
  isLikelyBot,
  utcDayKey,
} from "./view-tracking"

function headersOf(values: Record<string, string>): { get(name: string): string | null } {
  return { get: (name: string) => values[name.toLowerCase()] ?? null }
}

describe("isLikelyBot", () => {
  it("rejects empty and implausibly short user agents", () => {
    expect(isLikelyBot(null)).toBe(true)
    expect(isLikelyBot("")).toBe(true)
    expect(isLikelyBot("abc")).toBe(true)
  })

  it("flags known crawlers and automation clients", () => {
    expect(isLikelyBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(true)
    expect(isLikelyBot("curl/8.4.0")).toBe(true)
    expect(isLikelyBot("python-requests/2.31.0")).toBe(true)
    expect(isLikelyBot("Mozilla/5.0 headlesschrome/120")).toBe(true)
  })

  it("accepts a normal browser user agent", () => {
    expect(
      isLikelyBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"),
    ).toBe(false)
  })
})

describe("extractClientIp", () => {
  it("uses the first forwarded address", () => {
    expect(extractClientIp(headersOf({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7")
  })

  it("falls back to x-real-ip and then a stable placeholder", () => {
    expect(extractClientIp(headersOf({ "x-real-ip": "198.51.100.9" }))).toBe("198.51.100.9")
    expect(extractClientIp(headersOf({}))).toBe("unknown")
  })
})

describe("view fingerprinting", () => {
  it("uses UTC calendar-day keys", () => {
    expect(utcDayKey(new Date("2026-12-13T23:59:59.000Z"))).toBe("2026-12-13")
  })

  it("is deterministic for the same visitor and day but changes across days", () => {
    const a = buildVisitorFingerprint("203.0.113.7", "UA", "2026-12-13")
    const b = buildVisitorFingerprint("203.0.113.7", "UA", "2026-12-13")
    const c = buildVisitorFingerprint("203.0.113.7", "UA", "2026-12-14")
    expect(a).toBe(b)
    expect(a).not.toBe(c)
    expect(a).not.toContain("203.0.113.7")
  })
})

describe("recordResumeView", () => {
  let mod: typeof import("./db")

  beforeAll(async () => {
    process.env.ANALYTICS_DB_PATH = ":memory:"
    mod = await import("./db")
  })

  afterAll(() => {
    mod.closeDbForTests()
    delete process.env.ANALYTICS_DB_PATH
  })

  it("deduplicates the same visitor within a day", () => {
    const base = {
      resumeId: "resume-1",
      ownerId: "owner-1",
      visitorHash: "hash-a",
      viewDay: "2026-12-13",
    }
    expect(mod.recordResumeView(base)).toBe(true)
    expect(mod.recordResumeView(base)).toBe(false)
  })

  it("counts distinct visitors and days for the owner", () => {
    mod.recordResumeView({
      resumeId: "resume-1",
      ownerId: "owner-1",
      visitorHash: "hash-b",
      viewDay: "2026-12-13",
    })
    mod.recordResumeView({
      resumeId: "resume-1",
      ownerId: "owner-1",
      visitorHash: "hash-a",
      viewDay: "2026-12-14",
    })
    expect(mod.countResumeViews("owner-1")).toBe(3)
    expect(mod.countResumeViews("owner-2")).toBe(0)
  })
})
