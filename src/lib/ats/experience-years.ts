import type { Experience } from "@/types"

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
}

function monthIndexOf(text: string): number | null {
  const letters = text.toLowerCase().replace(/[^a-z]/g, "")
  if (!letters) return null
  if (MONTH_INDEX[letters] !== undefined) return MONTH_INDEX[letters]
  const short = letters.slice(0, 3)
  if (short.length === 3 && MONTH_INDEX[short] !== undefined) return MONTH_INDEX[short]
  return null
}

export function parseDate(text: string): Date | null {
  const t = (text ?? "").trim()
  if (!t) return null
  const yearMatch = t.match(/((?:19|20)\d{2})/)
  if (!yearMatch) return null
  const year = Number(yearMatch[1])
  if (year < 1970 || year > 2100) return null

  const month = monthIndexOf(t)
  if (month !== null) return new Date(year, month, 1)

  const numericMonth = t.match(/\b(1[0-2]|0?[1-9])\s*[/-]\s*((?:19|20)\d{2})\b/)
  if (numericMonth) return new Date(Number(numericMonth[2]), Number(numericMonth[1]) - 1, 1)

  return new Date(year, 0, 1)
}

const PRESENT_PATTERN = /present|current|now|ongoing|today/i

export function isPresentToken(text: string): boolean {
  const t = (text ?? "").replace(/[–—-]/g, " ")
  return PRESENT_PATTERN.test(t)
}

export interface ExperienceSpan {
  start: Date
  end: Date
}

export interface ExperienceYearsResult {
  years: number | null
  spans: ExperienceSpan[]
  unparsedEntries: number
}

function monthsBetween(a: Date, b: Date): number {
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth())
}

/**
 * Computes total years of professional experience from parsed work entries.
 *
 * - Supports "Jan 2022 - Present", "2022 - 2024", "Jun 2021 - Dec 2023", "01/2022 - 2023".
 * - Treats "Present"/"Current" (or current: true) as running to the reference date.
 * - Merges overlapping periods so time is never double counted.
 * - Returns `years: null` when no entry has a reliably parseable date range.
 */
export function computeExperienceYears(
  experiences: Pick<Experience, "startDate" | "endDate" | "current">[],
  referenceDate: Date = new Date()
): ExperienceYearsResult {
  const spans: ExperienceSpan[] = []
  let unparsedEntries = 0

  for (const exp of experiences ?? []) {
    const start = parseDate(exp.startDate ?? "")
    if (!start) {
      unparsedEntries++
      continue
    }
    let end: Date | null = null
    if (exp.current === true || isPresentToken(exp.endDate ?? "")) {
      end = referenceDate
    } else {
      end = parseDate(exp.endDate ?? "")
    }
    if (!end) {
      unparsedEntries++
      continue
    }
    if (end.getTime() < start.getTime()) {
      unparsedEntries++
      continue
    }
    spans.push({ start, end })
  }

  if (spans.length === 0) return { years: null, spans: [], unparsedEntries }

  spans.sort((a, b) => a.start.getTime() - b.start.getTime())

  const merged: ExperienceSpan[] = []
  let cur = spans[0]
  for (let i = 1; i < spans.length; i++) {
    const next = spans[i]
    if (next.start.getTime() <= cur.end.getTime()) {
      if (next.end.getTime() > cur.end.getTime()) cur = { start: cur.start, end: next.end }
    } else {
      merged.push(cur)
      cur = next
    }
  }
  merged.push(cur)

  const totalMonths = merged.reduce((sum, span) => sum + monthsBetween(span.start, span.end), 0)
  const years = Math.round((totalMonths / 12) * 10) / 10

  return { years: years > 0 ? years : null, spans: merged, unparsedEntries }
}

export function formatYears(years: number): string {
  if (years >= 1) return String(Math.round(years))
  return years > 0 ? String(Math.round(years * 10) / 10) : "0"
}
