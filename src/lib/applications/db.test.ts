import { describe, it, expect, beforeAll, afterAll } from "vitest"

const USER_A = "apps-user-a"
const USER_B = "apps-user-b"

let mod: typeof import("./db")

beforeAll(async () => {
  process.env.APPLICATIONS_DB_PATH = ":memory:"
  mod = await import("./db")
})

afterAll(() => {
  mod.closeDbForTests()
  delete process.env.APPLICATIONS_DB_PATH
})

function baseInput(overrides: Partial<Parameters<typeof mod.createApplication>[1]> = {}) {
  return {
    companyName: "Acme Inc.",
    jobRole: "Frontend Developer",
    applicationDate: "2026-11-01",
    location: "Remote",
    jobUrl: "https://example.com/jobs/1",
    currentStatus: "applied" as const,
    notes: null,
    ...overrides,
  }
}

describe("job applications store", () => {
  let id = ""

  it("creates an application and starts its status history", () => {
    const created = mod.createApplication(USER_A, baseInput())
    id = created.id
    expect(created.companyName).toBe("Acme Inc.")
    expect(created.currentStatus).toBe("applied")
    expect(created.reachedInterview).toBe(false)
  })

  it("scopes reads to the owning user", () => {
    expect(mod.listApplications(USER_A)).toHaveLength(1)
    expect(mod.listApplications(USER_B)).toHaveLength(0)
    expect(mod.getApplication(USER_B, id)).toBeNull()
  })

  it("records status changes and marks interview reach", () => {
    const updated = mod.updateApplication(USER_A, id, { currentStatus: "interview" })
    expect(updated?.currentStatus).toBe("interview")
    expect(updated?.reachedInterview).toBe(true)
  })

  it("keeps reachedInterview after moving past the interview stage", () => {
    const updated = mod.updateApplication(USER_A, id, { currentStatus: "offer" })
    expect(updated?.currentStatus).toBe("offer")
    expect(updated?.reachedInterview).toBe(true)
  })

  it("orders applications by application date descending", () => {
    mod.createApplication(USER_A, baseInput({ companyName: "Older", applicationDate: "2026-01-01" }))
    const newer = mod.createApplication(USER_A, baseInput({ companyName: "Newer", applicationDate: "2026-12-01" }))
    const list = mod.listApplications(USER_A)
    expect(list[0].id).toBe(newer.id)
  })

  it("deletes an owned application and reports missing ones", () => {
    expect(mod.deleteApplication(USER_B, id)).toBe(false)
    expect(mod.deleteApplication(USER_A, id)).toBe(true)
    expect(mod.getApplication(USER_A, id)).toBeNull()
  })
})
