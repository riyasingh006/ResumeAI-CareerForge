import { describe, it, expect, beforeAll } from "vitest"
import {
  computeAnalytics,
  extractSectionScores,
  mergeAnalyticsEvents,
  parseRange,
  percentChange,
  type AnalyticsEventRecord,
  type SectionScore,
} from "./aggregator"

const USER_A = "user-a"
const USER_B = "user-b"
const NOW = new Date(2026, 7, 21, 12, 0, 0)

let eventCounter = 0

function mkEvent(
  score: number | null,
  isoCreatedAt: string,
  options: { userId?: string; sections?: SectionScore[] } = {},
): AnalyticsEventRecord {
  eventCounter += 1
  return {
    id: `evt-${eventCounter}`,
    userId: options.userId ?? USER_A,
    score,
    sections: options.sections ?? null,
    createdAt: isoCreatedAt,
  }
}

function iso(year: number, month: number, day: number, hour = 12): string {
  return new Date(year, month - 1, day, hour, 0, 0).toISOString()
}

const emptySections: SectionScore[] = []

describe("parseRange", () => {
  it("accepts valid ranges case-insensitively", () => {
    expect(parseRange("7d")).toBe("7d")
    expect(parseRange("30D")).toBe("30d")
    expect(parseRange(" 90d ")).toBe("90d")
    expect(parseRange("1Y")).toBe("1y")
  })

  it("rejects invalid ranges", () => {
    expect(parseRange("14d")).toBeNull()
    expect(parseRange("wizard")).toBeNull()
    expect(parseRange(null)).toBeNull()
  })
})

describe("new user with no activity", () => {
  it("returns honest empty analytics", () => {
    const result = computeAnalytics([], "30d", NOW)
    expect(result.summary.scoreTrend).toBeNull()
    expect(result.summary.totalViews).toBeNull()
    expect(result.summary.applications).toBeNull()
    expect(result.summary.interviewRate).toBeNull()
    expect(result.comparisons.scoreTrend).toBeNull()
    expect(result.scoreHistory.every((p) => p.score === null)).toBe(true)
    expect(result.sectionsQuality.available).toBe(false)
    expect(result.sectionsQuality.sections).toEqual(emptySections)
    expect(result.capabilities.viewTracking).toBe(false)
    expect(result.capabilities.applicationTracking).toBe(false)
  })
})

describe("single analysis", () => {
  it("score trend equals the analysis score and history has one point", () => {
    const events = [mkEvent(72, iso(2026, 8, 20))]
    const result = computeAnalytics(events, "30d", NOW)
    expect(result.summary.scoreTrend).toBe(72)
    const scored = result.scoreHistory.filter((p) => p.score !== null)
    expect(scored).toHaveLength(1)
    expect(scored[0].score).toBe(72)
  })
})

describe("multiple analyses on different days", () => {
  it("each day keeps its own latest score", () => {
    const events = [
      mkEvent(60, iso(2026, 8, 10)),
      mkEvent(75, iso(2026, 8, 15)),
      mkEvent(80, iso(2026, 8, 20)),
    ]
    const result = computeAnalytics(events, "30d", NOW)
    expect(result.summary.scoreTrend).toBe(Math.round((60 + 75 + 80) / 3))
    const scored = result.scoreHistory.filter((p) => p.score !== null)
    expect(scored.map((p) => p.score)).toEqual([60, 75, 80])
  })
})

describe("multiple analyses on the same day", () => {
  it("uses the LATEST analysis of that day consistently", () => {
    const events = [
      mkEvent(55, iso(2026, 8, 20, 9)),
      mkEvent(70, iso(2026, 8, 20, 15)),
      mkEvent(65, iso(2026, 8, 20, 12)),
    ]
    const result = computeAnalytics(events, "30d", NOW)
    const point = result.scoreHistory.find((p) => p.date === "Aug 20")
    expect(point?.score).toBe(70)
  })
})

describe("date range bucketing", () => {
  it("7D produces 7 daily buckets including today", () => {
    const result = computeAnalytics([], "7d", NOW)
    expect(result.scoreHistory).toHaveLength(7)
    expect(result.scoreHistory[0].date).toBe("Aug 15")
    expect(result.scoreHistory[6].date).toBe("Aug 21")
  })

  it("30D produces 30 daily buckets", () => {
    const result = computeAnalytics([], "30d", NOW)
    expect(result.scoreHistory).toHaveLength(30)
    expect(result.scoreHistory[0].date).toBe("Jul 23")
    expect(result.scoreHistory[29].date).toBe("Aug 21")
  })

  it("90D produces weekly buckets covering the window", () => {
    const result = computeAnalytics([], "90d", NOW)
    expect(result.scoreHistory.length).toBe(13)
    expect(result.scoreHistory[0].date).toBe("May 24")
    expect(result.scoreHistory[12].date).toBe("Aug 16")
    const coveredDays =
      result.scoreHistory.reduce((sum, _, i) => sum + (i < 12 ? 7 : 90 - 12 * 7), 0)
    expect(coveredDays).toBe(90)
  })

  it("1Y produces monthly buckets with year disambiguation for duplicate months", () => {
    const result = computeAnalytics([], "1y", NOW)
    expect(result.scoreHistory.length).toBe(13)
    expect(result.scoreHistory[0].date).toMatch(/^Aug 25$/)
    expect(result.scoreHistory[12].date).toMatch(/^Aug 26$/)
  })

  it("applicationsByWeek is always bucketed weekly over the selected range", () => {
    const week30 = computeAnalytics([], "30d", NOW).applicationsByWeek
    const week7 = computeAnalytics([], "7d", NOW).applicationsByWeek
    expect(week30.length).toBe(5)
    expect(week7.length).toBe(1)
  })
})

describe("no-data periods", () => {
  it("days without analyses are null gaps, not fabricated points", () => {
    const events = [mkEvent(64, iso(2026, 8, 15)), mkEvent(88, iso(2026, 8, 21, 9))]
    const result = computeAnalytics(events, "7d", NOW)
    expect(result.scoreHistory).toHaveLength(7)
    expect(result.scoreHistory[0].score).toBe(64)
    expect(result.scoreHistory.slice(1, 6).every((p) => p.score === null)).toBe(true)
    expect(result.scoreHistory[6].score).toBe(88)
  })
})

describe("previous-period comparison", () => {
  it("compares against the equivalent previous window with percentage-point change", () => {
    const events = [
      mkEvent(60, iso(2026, 7, 1)),
      mkEvent(80, iso(2026, 8, 10)),
    ]
    const result = computeAnalytics(events, "30d", NOW)
    expect(result.comparisons.scoreTrend).toEqual({
      current: 80,
      previous: 60,
      change: 20,
      direction: "up",
    })
  })

  it("reports a down direction when the score drops", () => {
    const events = [
      mkEvent(90, iso(2026, 7, 1)),
      mkEvent(70, iso(2026, 8, 10)),
    ]
    const comparison = computeAnalytics(events, "30d", NOW).comparisons.scoreTrend
    expect(comparison?.direction).toBe("down")
    expect(comparison?.change).toBe(-20)
  })

  it("handles previous period with no data without NaN or Infinity", () => {
    const events = [mkEvent(80, iso(2026, 8, 10))]
    const result = computeAnalytics(events, "30d", NOW)
    expect(result.comparisons.scoreTrend).toBeNull()
  })
})

describe("percentChange helper guards", () => {
  it("returns null when previous is zero to avoid Infinity", () => {
    expect(percentChange(10, 0)).toBeNull()
  })

  it("computes rounded percentage change otherwise", () => {
    expect(percentChange(110, 100)).toBe(10)
    expect(percentChange(50, 200)).toBe(-75)
  })
})

describe("sections quality", () => {
  it("uses the latest analyzed resume in the range", () => {
    const events = [
      mkEvent(60, iso(2026, 8, 5), {
        sections: [
          { name: "Experience", value: 40 },
          { name: "Skills", value: 50 },
        ],
      }),
      mkEvent(75, iso(2026, 8, 18), {
        sections: [
          { name: "Experience", value: 82 },
          { name: "Skills", value: 66 },
          { name: "Projects", value: 71 },
        ],
      }),
    ]
    const result = computeAnalytics(events, "30d", NOW)
    expect(result.sectionsQuality.available).toBe(true)
    expect(result.sectionsQuality.analyzedAt).toBe(events[1].createdAt)
    expect(result.sectionsQuality.sections).toEqual([
      { name: "Experience", value: 82 },
      { name: "Skills", value: 66 },
      { name: "Projects", value: 71 },
    ])
  })

  it("is unavailable when no analysis in range carries section data", () => {
    const events = [mkEvent(60, iso(2026, 8, 5))]
    const result = computeAnalytics(events, "30d", NOW)
    expect(result.sectionsQuality.available).toBe(false)
  })
})

describe("extractSectionScores mapping", () => {
  it("passes engine categories through verbatim as section quality values", () => {
    const atsScore = {
      overall: 70,
      categories: [
        { name: "ATS Parsability", score: 91.2, weight: 20, feedback: "" },
        { name: "ATS Essentials", score: 75, weight: 10, feedback: "" },
        { name: "Section Completeness", score: 63, weight: 5, feedback: "" },
        { name: "Experience Relevance", score: 82, weight: 10, feedback: "" },
      ],
    } as unknown as Parameters<typeof extractSectionScores>[0]
    expect(extractSectionScores(atsScore)).toEqual([
      { name: "ATS Parsability", value: 91 },
      { name: "ATS Essentials", value: 75 },
      { name: "Section Completeness", value: 63 },
      { name: "Experience Relevance", value: 82 },
    ])
  })

  it("ignores malformed categories", () => {
    const atsScore = {
      overall: 70,
      categories: [
        { name: "", score: 50, weight: 1, feedback: "" },
        { name: "Content Quality", score: Number.NaN, weight: 1, feedback: "" },
        { name: "Recruiter Readiness", score: 64, weight: 1, feedback: "" },
      ],
    } as unknown as Parameters<typeof extractSectionScores>[0]
    expect(extractSectionScores(atsScore)).toEqual([{ name: "Recruiter Readiness", value: 64 }])
  })
})

describe("zero applications", () => {
  it("reports truthful zeros for untracked application data", () => {
    const result = computeAnalytics([], "30d", NOW)
    expect(result.applicationsByWeek.every((w) => w.applications === 0 && w.interviews === 0)).toBe(true)
    expect(result.summary.applications).toBeNull()
    expect(result.summary.interviewRate).toBeNull()
  })
})

describe("new analysis updates score history", () => {
  it("recomputation reflects newly recorded analyses", () => {
    const before = computeAnalytics([mkEvent(60, iso(2026, 8, 20))], "30d", NOW)
    const after = computeAnalytics(
      [mkEvent(60, iso(2026, 8, 20)), mkEvent(85, iso(2026, 8, 21, 9))],
      "30d",
      NOW,
    )
    expect(before.scoreHistory.find((p) => p.date === "Aug 21")?.score).toBeNull()
    expect(after.scoreHistory.find((p) => p.date === "Aug 21")?.score).toBe(85)
    expect(after.summary.scoreTrend).not.toBe(before.summary.scoreTrend)
  })
})

describe("determinism", () => {
  it("same events + same range + same now produce identical results", () => {
    const events = [
      mkEvent(61, iso(2026, 8, 3)),
      mkEvent(74, iso(2026, 8, 12)),
      mkEvent(83, iso(2026, 8, 19)),
    ]
    const a = computeAnalytics(events, "30d", NOW)
    const b = computeAnalytics([...events].reverse(), "30d", NOW)
    expect(a).toEqual(b)
  })
})

describe("mergeAnalyticsEvents", () => {
  function mk(
    id: string,
    createdAt: string,
    resumeId: string | null,
    score = 70,
  ): AnalyticsEventRecord {
    return { id, userId: USER_A, score, sections: null, createdAt, resumeId }
  }

  it("drops a legacy event that duplicates a canonical analysis for the same upload", () => {
    const canonical = [mk("canon", iso(2026, 8, 20, 10), "resume-1")]
    const legacy = [mk("legacy", iso(2026, 8, 20, 10), "resume-1")]
    const merged = mergeAnalyticsEvents(canonical, legacy)
    expect(merged.map((e) => e.id)).toEqual(["canon"])
  })

  it("keeps a legacy event for the same resume saved at a different time", () => {
    const canonical = [mk("canon", iso(2026, 8, 20, 10), "resume-1")]
    const legacy = [mk("legacy", iso(2026, 8, 20, 15), "resume-1")]
    const merged = mergeAnalyticsEvents(canonical, legacy)
    expect(merged.map((e) => e.id)).toEqual(["canon", "legacy"])
  })

  it("keeps legacy events with no resume id or a different resume", () => {
    const canonical = [mk("canon", iso(2026, 8, 20, 10), "resume-1")]
    const legacy = [
      mk("no-resume", iso(2026, 8, 20, 10), null),
      mk("other-resume", iso(2026, 8, 20, 10), "resume-2"),
    ]
    const merged = mergeAnalyticsEvents(canonical, legacy)
    expect(merged.map((e) => e.id)).toEqual(["canon", "no-resume", "other-resume"])
  })

  it("returns canonical events unchanged when there is nothing legacy", () => {
    const canonical = [mk("a", iso(2026, 8, 18, 9), "resume-1"), mk("b", iso(2026, 8, 19, 9), "resume-1")]
    expect(mergeAnalyticsEvents(canonical, [])).toEqual(canonical)
  })
})

describe("database isolation", () => {
  beforeAll(() => {
    process.env.ANALYTICS_DB_PATH = ":memory:"
  })

  it("scopes stored events strictly to the requesting user", async () => {
    const { recordAnalysisEvent, getAnalysisEvents } = await import("./db")
    recordAnalysisEvent({
      userId: USER_A,
      score: 77,
      sections: [{ name: "Skills", value: 70 }],
      createdAt: new Date(2026, 7, 20, 10, 0, 0),
    })
    recordAnalysisEvent({
      userId: USER_B,
      score: 42,
      sections: [],
      createdAt: new Date(2026, 7, 20, 11, 0, 0),
    })

    const userAEvents = getAnalysisEvents(USER_A, new Date(2026, 0, 1).toISOString(), new Date(2027, 0, 1).toISOString())
    expect(userAEvents).toHaveLength(1)
    expect(userAEvents[0].userId).toBe(USER_A)
    expect(userAEvents[0].score).toBe(77)

    const userBEvents = getAnalysisEvents(USER_B, new Date(2026, 0, 1).toISOString(), new Date(2027, 0, 1).toISOString())
    expect(userBEvents).toHaveLength(1)
    expect(userBEvents[0].score).toBe(42)
  })

  it("filters by date window", async () => {
    const { getAnalysisEvents } = await import("./db")
    const from = new Date(2026, 7, 21, 0, 0, 0).toISOString()
    const to = new Date(2026, 7, 22, 0, 0, 0).toISOString()
    expect(getAnalysisEvents(USER_A, from, to)).toHaveLength(0)
  })
})
