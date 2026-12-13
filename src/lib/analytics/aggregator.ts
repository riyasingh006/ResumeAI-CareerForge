import type { ATSScore } from "@/types"
import type { ApplicationStatus } from "@/lib/applications/types"

export type AnalyticsRange = "7d" | "30d" | "90d" | "1y"

export const ANALYTICS_RANGES: AnalyticsRange[] = ["7d", "30d", "90d", "1y"]

const RANGE_DAYS: Record<AnalyticsRange, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "1y": 365,
}

export interface SectionScore {
  name: string
  value: number
}

export interface AnalyticsEventRecord {
  id: string
  userId: string
  score: number | null
  sections: SectionScore[] | null
  createdAt: string
  resumeId?: string | null
}

export interface ScorePoint {
  date: string
  score: number | null
}

export interface Comparison {
  current: number
  previous: number
  change: number
  direction: "up" | "down" | "flat"
}

export interface ApplicationPeriod {
  period: string
  applications: number
  interviews: number
}

export interface ApplicationInsight {
  /** Calendar date in YYYY-MM-DD form. */
  applicationDate: string
  currentStatus: ApplicationStatus
  reachedInterview: boolean
}

export interface AnalyticsInsights {
  totalViews: number
  applications: ApplicationInsight[]
}

export interface AnalyticsResult {
  range: AnalyticsRange
  generatedAt: string
  capabilities: { viewTracking: boolean; applicationTracking: boolean }
  summary: {
    totalViews: number | null
    scoreTrend: number | null
    applications: number | null
    interviewRate: number | null
  }
  comparisons: {
    totalViews: Comparison | null
    scoreTrend: Comparison | null
    applications: Comparison | null
    interviewRate: Comparison | null
  }
  scoreHistory: ScorePoint[]
  sectionsQuality: { available: boolean; analyzedAt: string | null; sections: SectionScore[] }
  applicationsByWeek: ApplicationPeriod[]
}

const DAY_MS = 24 * 60 * 60 * 1000

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

interface Window {
  start: Date
  end: Date
}

function currentWindow(range: AnalyticsRange, now: Date): Window {
  return { start: new Date(startOfDay(now).getTime() - (RANGE_DAYS[range] - 1) * DAY_MS), end: now }
}

function previousWindow(range: AnalyticsRange, now: Date): Window {
  const cur = currentWindow(range, now)
  return { start: new Date(cur.start.getTime() - RANGE_DAYS[range] * DAY_MS), end: cur.start }
}

interface Bucket {
  label: string
  start: number
  end: number
  latestScore: number | null
}

function dayLabel(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function monthLabel(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short" })
}

function buildBuckets(window: Window, range: AnalyticsRange): Bucket[] {
  const buckets: Bucket[] = []
  if (range === "1y") {
    const months: { key: string; date: Date; start: number; end: number }[] = []
    let cursor = new Date(window.start.getFullYear(), window.start.getMonth(), 1)
    while (cursor.getTime() < window.end.getTime()) {
      const next = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
      months.push({
        key: `${cursor.getFullYear()}-${cursor.getMonth()}`,
        date: cursor,
        start: cursor.getTime(),
        end: next.getTime(),
      })
      cursor = next
    }
    const labels = months.map((m) => monthLabel(m.date))
    const needsYear = new Set(labels).size !== labels.length
    months.forEach((m, i) => {
      buckets.push({
        label: needsYear ? m.date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }) : labels[i],
        start: m.start,
        end: m.end,
        latestScore: null,
      })
    })
    return buckets
  }

  if (range === "90d") {
    let cursor = window.start.getTime()
    while (cursor < window.end.getTime()) {
      const next = Math.min(cursor + 7 * DAY_MS, window.end.getTime())
      buckets.push({ label: dayLabel(new Date(cursor)), start: cursor, end: next, latestScore: null })
      cursor = next
    }
    return buckets
  }

  let cursor = startOfDay(new Date(window.start)).getTime()
  while (cursor < window.end.getTime()) {
    const next = cursor + DAY_MS
    buckets.push({ label: dayLabel(new Date(cursor)), start: cursor, end: next, latestScore: null })
    cursor = next
  }
  return buckets
}

function assignEventsToBuckets(buckets: Bucket[], events: AnalyticsEventRecord[]): void {
  for (const event of events) {
    const t = new Date(event.createdAt).getTime()
    if (!Number.isFinite(t)) continue
    for (const bucket of buckets) {
      if (t >= bucket.start && t < bucket.end && event.score !== null && Number.isFinite(event.score)) {
        bucket.latestScore = event.score
      }
    }
  }
}

function averageBucketScore(buckets: Bucket[]): number | null {
  const scores = buckets.map((b) => b.latestScore).filter((s): s is number => s !== null)
  if (scores.length === 0) return null
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
}

export function percentChange(current: number, previous: number): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous <= 0) return null
  return Math.round(((current - previous) / previous) * 1000) / 10
}

function pointDifferenceComparison(current: number | null, previous: number | null): Comparison | null {
  if (current === null || previous === null) return null
  const change = Math.round((current - previous) * 10) / 10
  return {
    current,
    previous,
    change,
    direction: change > 0 ? "up" : change < 0 ? "down" : "flat",
  }
}

export function extractSectionScores(atsScore: ATSScore): SectionScore[] {
  const sections: SectionScore[] = []
  for (const category of atsScore.categories ?? []) {
    if (category?.name && Number.isFinite(category.score)) {
      sections.push({ name: category.name, value: Math.round(category.score) })
    }
  }
  return sections
}

/**
 * Combines the canonical analysis history (persisted `resume_analyses`) with
 * legacy `analytics_events`. A legacy event is dropped when it represents the
 * same upload as a canonical analysis (matching resume saved within a short
 * window), so a single analysis is never counted twice.
 */
export function mergeAnalyticsEvents(
  canonical: AnalyticsEventRecord[],
  legacy: AnalyticsEventRecord[],
): AnalyticsEventRecord[] {
  const DEDUPE_WINDOW_MS = 5 * 60 * 1000
  const canonicalTimesByResume = new Map<string, number[]>()
  for (const event of canonical) {
    if (!event.resumeId) continue
    const t = new Date(event.createdAt).getTime()
    if (!Number.isFinite(t)) continue
    const times = canonicalTimesByResume.get(event.resumeId) ?? []
    times.push(t)
    canonicalTimesByResume.set(event.resumeId, times)
  }

  const merged = [...canonical]
  for (const event of legacy) {
    if (event.resumeId) {
      const t = new Date(event.createdAt).getTime()
      const times = canonicalTimesByResume.get(event.resumeId)
      const isDuplicate =
        Number.isFinite(t) &&
        times !== undefined &&
        times.some((canonicalTime) => Math.abs(canonicalTime - t) <= DEDUPE_WINDOW_MS)
      if (isDuplicate) continue
    }
    merged.push(event)
  }
  return merged
}

export function parseRange(input: string | null | undefined): AnalyticsRange | null {
  if (!input) return null
  const normalized = input.trim().toLowerCase()
  return (ANALYTICS_RANGES as string[]).includes(normalized) ? (normalized as AnalyticsRange) : null
}

function applicationTimestamp(applicationDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(applicationDate)
  if (!match) return null
  const t = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).getTime()
  return Number.isFinite(t) ? t : null
}

export function computeAnalytics(
  events: AnalyticsEventRecord[],
  range: AnalyticsRange,
  now: Date = new Date(),
  insights?: AnalyticsInsights,
): AnalyticsResult {
  const orderedEvents = [...events].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )
  const cur = currentWindow(range, now)
  const prev = previousWindow(range, now)

  const curEvents = orderedEvents.filter((e) => {
    const t = new Date(e.createdAt).getTime()
    return t >= cur.start.getTime() && t < cur.end.getTime()
  })
  const prevEvents = orderedEvents.filter((e) => {
    const t = new Date(e.createdAt).getTime()
    return t >= prev.start.getTime() && t < prev.end.getTime()
  })

  const curBuckets = buildBuckets(cur, range)
  assignEventsToBuckets(curBuckets, curEvents)

  const prevBuckets = buildBuckets(prev, range)
  assignEventsToBuckets(prevBuckets, prevEvents)

  const scoreTrend = averageBucketScore(curBuckets)
  const prevScoreTrend = averageBucketScore(prevBuckets)

  const sectionedEvents = curEvents.filter((e) => e.sections && e.sections.length > 0)
  const latestSectioned = sectionedEvents[sectionedEvents.length - 1]

  const weekRange = buildBuckets(cur, "90d")
  const weeklyBuckets = weekRange.map((b) => ({
    period: b.label,
    applications: 0,
    interviews: 0,
  }))

  let totalViews: number | null = null
  let applications: number | null = null
  let interviewRate: number | null = null

  if (insights) {
    totalViews = insights.totalViews
    applications = insights.applications.length

    const eligible = insights.applications.filter((a) => a.currentStatus !== "withdrawn")
    if (eligible.length > 0) {
      const interviews = eligible.filter((a) => a.reachedInterview).length
      interviewRate = Math.round((interviews / eligible.length) * 1000) / 10
    }

    for (const app of insights.applications) {
      const t = applicationTimestamp(app.applicationDate)
      if (t === null) continue
      const index = weekRange.findIndex((b) => t >= b.start && t < b.end)
      if (index === -1) continue
      weeklyBuckets[index].applications += 1
      if (app.reachedInterview && app.currentStatus !== "withdrawn") {
        weeklyBuckets[index].interviews += 1
      }
    }
  }

  return {
    range,
    generatedAt: now.toISOString(),
    capabilities: {
      viewTracking: insights !== undefined,
      applicationTracking: insights !== undefined,
    },
    summary: {
      totalViews,
      scoreTrend,
      applications,
      interviewRate,
    },
    comparisons: {
      totalViews: null,
      scoreTrend: pointDifferenceComparison(scoreTrend, prevScoreTrend),
      applications: null,
      interviewRate: null,
    },
    scoreHistory: curBuckets.map((b) => ({ date: b.label, score: b.latestScore })),
    sectionsQuality: latestSectioned
      ? { available: true, analyzedAt: latestSectioned.createdAt, sections: latestSectioned.sections ?? [] }
      : { available: false, analyzedAt: null, sections: [] },
    applicationsByWeek: weeklyBuckets,
  }
}
