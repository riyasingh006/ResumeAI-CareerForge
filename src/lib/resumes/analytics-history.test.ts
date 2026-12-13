import { describe, it, expect, beforeAll, afterAll } from "vitest"
import type { ATSScore, ResumeData } from "@/types"

const USER_A = "user-a"
const USER_B = "user-b"

let mod: typeof import("./db")

function makeResume(id: string, createdAt: string): ResumeData {
  return { id, createdAt, updatedAt: createdAt, fileName: `${id}.pdf` } as unknown as ResumeData
}

function makeAts(overall: number): ATSScore {
  return {
    overall,
    categories: [
      { name: "Experience", score: 80, weight: 10, feedback: "" },
      { name: "Skills", score: 66.6, weight: 10, feedback: "" },
    ],
  } as unknown as ATSScore
}

function iso(year: number, month: number, day: number, hour = 12): string {
  return new Date(year, month - 1, day, hour, 0, 0).toISOString()
}

beforeAll(async () => {
  process.env.RESUMES_DB_PATH = ":memory:"
  mod = await import("./db")
})

afterAll(() => {
  mod.closeDbForTests()
  delete process.env.RESUMES_DB_PATH
})

describe("getAnalysisHistory", () => {
  beforeAll(() => {
    const a1 = iso(2026, 8, 10)
    const a2 = iso(2026, 8, 20)
    mod.saveAnalysis({
      userId: USER_A,
      resume: makeResume("resume-a1", a1),
      atsScore: makeAts(72.4),
      createdAt: new Date(a1),
    })
    mod.saveAnalysis({
      userId: USER_A,
      resume: makeResume("resume-a2", a2),
      atsScore: makeAts(81),
      createdAt: new Date(a2),
    })
    mod.saveAnalysis({
      userId: USER_B,
      resume: makeResume("resume-b1", a2),
      atsScore: makeAts(45),
      createdAt: new Date(a2),
    })
  })

  it("maps persisted analyses to analytics-ready records", () => {
    const history = mod.getAnalysisHistory(USER_A, iso(2026, 1, 1), iso(2027, 1, 1))
    expect(history).toHaveLength(2)
    expect(history[0]).toMatchObject({
      userId: USER_A,
      resumeId: "resume-a1",
      score: 72,
      createdAt: iso(2026, 8, 10),
    })
    expect(history[0].sections).toEqual([
      { name: "Experience", value: 80 },
      { name: "Skills", value: 67 },
    ])
  })

  it("scopes results to the requesting user", () => {
    expect(mod.getAnalysisHistory(USER_A, iso(2026, 1, 1), iso(2027, 1, 1))).toHaveLength(2)
    const other = mod.getAnalysisHistory(USER_B, iso(2026, 1, 1), iso(2027, 1, 1))
    expect(other).toHaveLength(1)
    expect(other[0].userId).toBe(USER_B)
    expect(other[0].score).toBe(45)
  })

  it("filters by the supplied date window", () => {
    const recent = mod.getAnalysisHistory(USER_A, iso(2026, 8, 15), iso(2027, 1, 1))
    expect(recent).toHaveLength(1)
    expect(recent[0].resumeId).toBe("resume-a2")
  })
})
