import type { ResumeData } from "@/types"
import { getBullets } from "./helpers"
import type { ParsedJobDescription } from "./jd"
import { CAREER_LEVELS } from "./config"
import { classifyCareerLevel } from "./understanding"

const SENIORITY_LEVELS = [
  { level: "Executive", keywords: ["chief", "cto", "vp", "vice president", "director"] },
  { level: "Principal / Staff", keywords: ["principal", "staff", "distinguished"] },
  { level: "Senior", keywords: ["senior", "sr.", "sr ", "lead", "head of"] },
  { level: "Mid", keywords: ["mid", "ii", "2"] },
  { level: "Junior", keywords: ["junior", "jr.", "jr ", "associate", "i"] },
  { level: "Intern", keywords: ["intern", "trainee", "apprentice"] },
]

export interface SeniorityReport {
  score: number
  careerLevel: string
  highestTitle: string
  yearsOfExperience: number
  progression: string[]
  hasLeadership: boolean
  meetsYearsRequirement: boolean
  yearsGap?: number
}

function classifyTitle(title: string): string {
  const t = title.toLowerCase()
  for (const s of SENIORITY_LEVELS) {
    if (s.keywords.some((k) => t.includes(k))) return s.level
  }
  return "Unspecified"
}

export function analyzeSeniority(
  resume: ResumeData,
  rawText: string,
  yearsOfExperience: number,
  parsedJd?: ParsedJobDescription,
  yearsReliable: boolean = true
): SeniorityReport {
  const roles = (resume.experience ?? []).filter((e) => e.position)
  const titles = roles.map((r) => r.position)
  const levels = roles.map((r) => classifyTitle(r.position))
  const hasLeadership = /team lead|lead|manager|director|head of|oversaw|managed a team|mentor/i.test(rawText)

  let score = 0
  const progression: string[] = []

  if (roles.length === 0) score += 10
  else if (roles.length === 1) score += 40
  else if (roles.length <= 3) score += 70
  else score += 85

  const rankIndex = new Map(SENIORITY_LEVELS.map((s, i) => [s.level, i]))
  let increased = 0
  for (let i = 1; i < levels.length; i++) {
    const prev = rankIndex.get(levels[i - 1]) ?? 3
    const cur = rankIndex.get(levels[i]) ?? 3
    if (cur < prev) {
      increased++
      progression.push(`Progressed from "${titles[i - 1]}" to "${titles[i]}"`)
    }
  }
  if (increased > 0) {
    score += Math.min(15, increased * 7)
  } else if (roles.length >= 2) {
    progression.push("No clear increase in seniority across roles")
  }

  if (hasLeadership) score += 10

  const yearsTarget = parsedJd?.experienceYears?.min ?? 0
  let meetsYearsRequirement = true
  if (yearsTarget > 0) {
    if (!yearsReliable) {
      // No parseable dates: give no credit and no penalty based on years.
    } else if (yearsOfExperience >= yearsTarget) score += 10
    else if (yearsOfExperience >= yearsTarget * 0.6) score += 6
    else {
      score += 0
      meetsYearsRequirement = false
    }
  } else {
    if (!yearsReliable) {
      // No years evidence: rely on titles only.
    } else if (yearsOfExperience >= 8) score += 10
    else if (yearsOfExperience >= 5) score += 8
    else if (yearsOfExperience >= 2) score += 6
    else if (yearsOfExperience >= 1) score += 3
  }

  const highestTitle = titles[0] ?? ""
  if (roles.length > 0 && levels.length > 0) {
    const top = levels.sort((a, b) => (rankIndex.get(a) ?? 3) - (rankIndex.get(b) ?? 3))[0]
    if (top === "Executive") score += 10
    else if (top === "Principal / Staff") score += 9
    else if (top === "Senior") score += 7
    else if (top === "Mid") score += 4
    else if (top === "Junior") score += 2
    else score += 5
  }

  let careerLevel: string
  if (roles.length > 0) {
    careerLevel = classifyCareerLevel(resume, rawText, yearsOfExperience)
  } else if (yearsOfExperience === 0 && /intern/i.test(rawText)) careerLevel = CAREER_LEVELS.intern
  else if (yearsOfExperience < 1) careerLevel = CAREER_LEVELS.entry
  else if (yearsOfExperience < 3) careerLevel = CAREER_LEVELS.mid
  else if (yearsOfExperience < 6) careerLevel = CAREER_LEVELS.senior
  else if (yearsOfExperience < 10) careerLevel = CAREER_LEVELS.lead
  else careerLevel = CAREER_LEVELS.manager

  return {
    score: Math.round(Math.max(0, Math.min(100, score))),
    careerLevel,
    highestTitle,
    yearsOfExperience,
    progression,
    hasLeadership,
    meetsYearsRequirement,
    yearsGap: yearsTarget > 0 && yearsReliable ? yearsTarget - yearsOfExperience : undefined,
  }
}
