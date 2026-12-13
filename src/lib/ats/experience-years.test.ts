import { describe, it, expect } from "vitest"
import {
  computeExperienceYears,
  parseDate,
  isPresentToken,
  formatYears,
} from "./experience-years"
import type { Experience } from "@/types"

const REF = new Date(2026, 7, 15)

function exp(
  startDate: string,
  endDate: string,
  current = false
): Pick<Experience, "startDate" | "endDate" | "current"> {
  return { startDate, endDate, current }
}

describe("parseDate", () => {
  it("parses month + year", () => {
    const d = parseDate("Jan 2022")
    expect(d?.getFullYear()).toBe(2022)
    expect(d?.getMonth()).toBe(0)
  })

  it("parses full month names and abbreviations", () => {
    expect(parseDate("June 2021")?.getMonth()).toBe(5)
    expect(parseDate("Dec 2023")?.getMonth()).toBe(11)
  })

  it("parses numeric month formats", () => {
    expect(parseDate("01/2022")?.getMonth()).toBe(0)
    expect(parseDate("12-2021")?.getMonth()).toBe(11)
  })

  it("parses year-only values as January", () => {
    const d = parseDate("2022")
    expect(d?.getFullYear()).toBe(2022)
    expect(d?.getMonth()).toBe(0)
  })

  it("rejects garbage and out-of-range years", () => {
    expect(parseDate("not a date")).toBeNull()
    expect(parseDate("")).toBeNull()
    expect(parseDate("1873")).toBeNull()
  })
})

describe("isPresentToken", () => {
  it("recognizes present markers", () => {
    expect(isPresentToken("Present")).toBe(true)
    expect(isPresentToken("Current")).toBe(true)
    expect(isPresentToken("Until Now")).toBe(true)
    expect(isPresentToken("Ongoing")).toBe(true)
    expect(isPresentToken("Dec 2022")).toBe(false)
    expect(isPresentToken("")).toBe(false)
  })
})

describe("computeExperienceYears", () => {
  it("counts 'Jan 2022 - Present' from the start date to the reference date", () => {
    const { years } = computeExperienceYears([exp("Jan 2022", "Present")], REF)
    expect(years).toBeGreaterThan(4)
    expect(years).toBeLessThan(5)
  })

  it("counts a simple '2022 - 2024' range as 2 years", () => {
    const { years } = computeExperienceYears([exp("2022", "2024")], REF)
    expect(years).toBe(2)
  })

  it("counts 'Jun 2021 - Dec 2023' as 2.5 years", () => {
    const { years } = computeExperienceYears([exp("Jun 2021", "Dec 2023")], REF)
    expect(years).toBe(2.5)
  })

  it("does not double-count overlapping periods", () => {
    const { years } = computeExperienceYears(
      [exp("Jan 2021", "Dec 2022"), exp("Jan 2022", "Present")],
      REF
    )
    const single = computeExperienceYears([exp("Jan 2021", "Present")], REF)
    expect(years).toBe(single.years)
  })

  it("merges adjacent/overlapping ranges exactly once", () => {
    const { years } = computeExperienceYears(
      [exp("2020", "2022"), exp("2021", "2023")],
      REF
    )
    expect(years).toBe(3)
  })

  it("returns null when no entry has a parseable range", () => {
    expect(computeExperienceYears([], REF).years).toBeNull()
    expect(computeExperienceYears([exp("", "")], REF).years).toBeNull()
    expect(computeExperienceYears([exp("Jan 2022", "")], REF).years).toBeNull()
  })

  it("skips inverted ranges without crashing", () => {
    const { years, unparsedEntries } = computeExperienceYears(
      [exp("Dec 2023", "Jun 2021")],
      REF
    )
    expect(years).toBeNull()
    expect(unparsedEntries).toBe(1)
  })

  it("treats current:true as running to the reference date", () => {
    const { years } = computeExperienceYears(
      [exp("2020", "", true)],
      REF
    )
    expect(years).toBeGreaterThan(5)
    expect(years).toBeLessThan(7)
  })
})

describe("formatYears", () => {
  it("rounds to whole years for display", () => {
    expect(formatYears(1.9)).toBe("2")
    expect(formatYears(4.583)).toBe("5")
  })
})
