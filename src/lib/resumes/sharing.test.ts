import { describe, it, expect, beforeAll, afterAll } from "vitest"
import type { ATSScore, ResumeData } from "@/types"

const OWNER = "share-owner"
const OTHER = "share-other"

let mod: typeof import("./db")

function makeResume(id: string): ResumeData {
  return {
    id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fileName: `${id}.pdf`,
    personalInfo: { name: "Jane Doe", email: "jane@example.com" },
  } as unknown as ResumeData
}

function makeAts(): ATSScore {
  return { overall: 80, categories: [] } as unknown as ATSScore
}

function saveResume(id: string, userId: string): void {
  mod.saveAnalysis({ userId, resume: makeResume(id), atsScore: makeAts() })
}

beforeAll(async () => {
  process.env.RESUMES_DB_PATH = ":memory:"
  mod = await import("./db")
})

afterAll(() => {
  mod.closeDbForTests()
  delete process.env.RESUMES_DB_PATH
})

describe("resume sharing", () => {
  it("keeps resumes private by default", () => {
    saveResume("private-resume", OWNER)
    const [item] = mod.listResumes(OWNER)
    expect(item.isPublic).toBe(false)
    expect(item.shareToken).toBeNull()
  })

  it("only allows the owner to enable sharing", () => {
    expect(mod.setResumeSharing(OTHER, "private-resume", true)).toBeNull()
    expect(mod.getSharedResumeByToken("does-not-exist")).toBeNull()
  })

  it("generates a valid share token on first enable and reuses it", () => {
    const first = mod.setResumeSharing(OWNER, "private-resume", true)
    expect(first?.isPublic).toBe(true)
    expect(mod.isValidShareToken(first?.shareToken)).toBe(true)

    const second = mod.setResumeSharing(OWNER, "private-resume", true)
    expect(second?.shareToken).toBe(first?.shareToken)
  })

  it("resolves the public resume through its token", () => {
    const state = mod.setResumeSharing(OWNER, "private-resume", true)
    const shared = mod.getSharedResumeByToken(state!.shareToken!)
    expect(shared?.resumeId).toBe("private-resume")
    expect(shared?.ownerId).toBe(OWNER)
    expect(shared?.resume.personalInfo?.name).toBe("Jane Doe")
  })

  it("stops resolving once sharing is disabled", () => {
    const state = mod.setResumeSharing(OWNER, "private-resume", true)
    mod.setResumeSharing(OWNER, "private-resume", false)
    expect(mod.getSharedResumeByToken(state!.shareToken!)).toBeNull()
    expect(mod.listResumes(OWNER)[0].shareToken).toBeNull()
  })
})
