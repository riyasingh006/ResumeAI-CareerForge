import type { ResumeData } from "@/types"
import { LEADERSHIP_VERBS, INTERNSHIP_WORDS } from "./lexicon"
import { detectSkills, detectDomain } from "./skills-taxonomy"
import { computeExperienceYears } from "./experience-years"
import type { ResumeUnderstanding } from "./types"
import { CAREER_LEVELS } from "./config"

export function buildUnderstanding(resume: ResumeData, rawText: string, yearsOfExperience: number, sectionPresent: string[], skillsDetected: string[], candidateDomain: string): ResumeUnderstanding {
  const allText = rawText.toLowerCase()
  const hasInternships = INTERNSHIP_WORDS.some((w) => allText.includes(w))

  const careerLevel = classifyCareerLevel(resume, rawText, yearsOfExperience)

  const leadership = LEADERSHIP_VERBS.some((v) => allText.includes(v)) || /team|mentor|lead|headed|oversaw|director|manager/i.test(allText)

  const topSkills = skillsDetected.slice(0, 10)

  const strengths: string[] = []
  if (leadership) strengths.push("Demonstrated leadership and ownership experience")
  if (topSkills.length >= 6) strengths.push(`Broad technical stack (${topSkills.length} skills detected)`)
  if (/\d+%|\$\d+|\d+(x|K|M)?\s*(users|requests|revenue|saved)/i.test(allText)) strengths.push("Quantified achievements with measurable impact")
  if (sectionPresent.includes("projects")) strengths.push("Hands-on project work alongside professional experience")
  if (sectionPresent.includes("certifications")) strengths.push("Active pursuit of professional certifications")
  if (strengths.length === 0) strengths.push("Clear and consistent career history")

  const weaknesses: string[] = []
  if (!sectionPresent.includes("experience")) weaknesses.push("No work experience section detected")
  if (!sectionPresent.includes("skills")) weaknesses.push("Skills section is missing")
  if (!sectionPresent.includes("education")) weaknesses.push("Education section is missing")
  if (!/\d+%|\$\d+|\d+x/.test(allText)) weaknesses.push("Achievements are not quantified with numbers")
  if (weaknesses.length === 0 && yearsOfExperience < 3) weaknesses.push("Limited professional experience to highlight")
  if (weaknesses.length === 0) weaknesses.push("Consider adding more specific metrics to strengthen impact")

  return {
    careerLevel,
    candidateDomain,
    yearsOfExperience,
    technicalStack: topSkills,
    leadership,
    hasInternships,
    strengths,
    weaknesses,
    topSkills,
    interviewReadiness: 0,
  }
}

/**
 * Derives a career level from actual job titles first, and only falls back to
 * years of experience when no title evidence exists. Never promotes a level
 * solely because of a high year count.
 */
export function classifyCareerLevel(resume: ResumeData, rawText: string, yearsOfExperience: number): string {
  const titles = (resume.experience ?? [])
    .map((e) => (e.position ?? "").toLowerCase().trim())
    .filter(Boolean)

  if (titles.length > 0) {
    const titleText = titles.join(" ")
    if (/\b(?:chief|cto|cfo|coo|vp|vice president|director|head of|head)\b/i.test(titleText)) return CAREER_LEVELS.manager
    if (/\b(?:principal|staff|distinguished)\b/i.test(titleText)) return CAREER_LEVELS.lead
    if (/\b(?:senior|sr\.?|lead)\b/i.test(titleText)) return CAREER_LEVELS.senior
    if (/\b(?:junior|jr\.?|associate)\b/i.test(titleText)) return CAREER_LEVELS.entry
    if (/\b(?:intern|trainee|apprentice)\b/i.test(titleText)) return CAREER_LEVELS.intern
    if (/\b(?:mid|ii|2nd|level\s*2)\b/i.test(titleText)) return CAREER_LEVELS.mid
  }

  const hasInternships = INTERNSHIP_WORDS.some((w) => rawText.toLowerCase().includes(w))
  if (hasInternships && yearsOfExperience === 0) return CAREER_LEVELS.intern
  if (yearsOfExperience < 1) return CAREER_LEVELS.entry
  if (yearsOfExperience < 3) return CAREER_LEVELS.mid
  if (yearsOfExperience < 6) return CAREER_LEVELS.senior
  if (yearsOfExperience < 10) return CAREER_LEVELS.lead
  return CAREER_LEVELS.manager
}

export interface CandidateProfile {
  domain: string
  years: number
  yearsReliable: boolean
  primaryTitle: string
}

export function inferCandidateProfile(resume: ResumeData, rawText: string): CandidateProfile {
  const skillData = detectSkills(rawText)
  const detected = skillData.detected.map((d) => d.name)
  const domain = detectDomain(rawText, detected)
  const result = computeExperienceYears(resume.experience ?? [])
  const years = result.years ?? 0
  const yearsReliable = result.spans.length > 0
  const primaryTitle = (resume.experience ?? []).find((e) => e.position?.trim())?.position?.trim() ?? ""
  return { domain, years, yearsReliable, primaryTitle }
}
