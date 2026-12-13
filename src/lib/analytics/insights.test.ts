import { describe, it, expect } from "vitest"
import { computeAnalytics, type AnalyticsInsights } from "./aggregator"

const now = new Date(2026, 11, 13, 12, 0, 0)

function insights(): AnalyticsInsights {
  return {
    totalViews: 42,
    applications: [
      { applicationDate: "2026-12-10", currentStatus: "interview", reachedInterview: true },
      { applicationDate: "2026-12-05", currentStatus: "rejected", reachedInterview: false },
      { applicationDate: "2026-12-11", currentStatus: "withdrawn", reachedInterview: false },
      { applicationDate: "2025-06-01", currentStatus: "applied", reachedInterview: false },
    ],
  }
}

describe("computeAnalytics with insights", () => {
  it("marks capabilities available and reports real totals", () => {
    const result = computeAnalytics([], "30d", now, insights())
    expect(result.capabilities).toEqual({ viewTracking: true, applicationTracking: true })
    expect(result.summary.totalViews).toBe(42)
    expect(result.summary.applications).toBe(4)
  })

  it("excludes withdrawn applications from the interview rate", () => {
    const result = computeAnalytics([], "30d", now, insights())
    // eligible = interview, rejected, applied (withdrawn excluded) => 1/3
    expect(result.summary.interviewRate).toBe(33.3)
  })

  it("buckets applications per week within the selected range only", () => {
    const result = computeAnalytics([], "30d", now, insights())
    expect(result.applicationsByWeek).toHaveLength(5)
    const totalApplications = result.applicationsByWeek.reduce((sum, w) => sum + w.applications, 0)
    const totalInterviews = result.applicationsByWeek.reduce((sum, w) => sum + w.interviews, 0)
    expect(totalApplications).toBe(3)
    expect(totalInterviews).toBe(1)
  })

  it("returns honest values for an empty application set", () => {
    const result = computeAnalytics([], "30d", now, { totalViews: 0, applications: [] })
    expect(result.capabilities).toEqual({ viewTracking: true, applicationTracking: true })
    expect(result.summary.totalViews).toBe(0)
    expect(result.summary.applications).toBe(0)
    expect(result.summary.interviewRate).toBeNull()
    expect(result.applicationsByWeek.every((w) => w.applications === 0 && w.interviews === 0)).toBe(true)
  })

  it("keeps legacy behavior when insights are omitted", () => {
    const result = computeAnalytics([], "30d", now)
    expect(result.capabilities).toEqual({ viewTracking: false, applicationTracking: false })
    expect(result.summary.totalViews).toBeNull()
    expect(result.summary.applications).toBeNull()
    expect(result.summary.interviewRate).toBeNull()
  })
})
