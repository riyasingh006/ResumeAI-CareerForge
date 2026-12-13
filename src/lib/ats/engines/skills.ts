import type { ResumeData } from "@/types"
import { clamp, countOccurrences, unique } from "../helpers"
import { detectSkills, getMissingIndustrySkills, detectDomain } from "../skills-taxonomy"
import type { CategoryInput, SkillAnalysis } from "../types"

function extractSkillLines(resume: ResumeData, rawText: string): string {
  if (resume.skills && resume.skills.length > 0) {
    return resume.skills
      .flatMap((c) => (c.skills ?? []).map((i) => i.name))
      .join(", ")
  }
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  const out: string[] = []
  for (let i = 0; i < lines.length; i++) {
    if (/^(skills|technical\s+skills|core\s+competencies|technologies|tech\s+stack|competencies|toolbox|skill\s+set):?$/i.test(lines[i])) {
      for (let j = i + 1; j < lines.length; j++) {
        if (/^[A-Z][\w\s]{0,30}:?$/i.test(lines[j])) break
        out.push(lines[j])
      }
      break
    }
  }
  return out.join(" ")
}

export function analyzeSkills(resume: ResumeData, rawText: string): SkillAnalysis {
  const skillText = extractSkillLines(resume, rawText)
  const full = skillText + "\n" + rawText
  const taxonomy = detectSkills(full)
  const detected = taxonomy.detected.map((d) => d.name)
  const grouped = taxonomy.grouped
  const categories = taxonomy.categories

  const domain = detectDomain(rawText, detected)
  const missingIndustrySkills = getMissingIndustrySkills(domain, detected)

  const hasLevels = /(proficient|advanced|intermediate|beginner|expert|familiar|working\s+knowledge)/i.test(skillText)
  const hasBreadth = categories.length >= 3
  const isFlat = categories.length <= 1 && detected.length > 3
  const isGrouped = categories.length >= 3

  const total = detected.length
  const uniqueCount = new Set(detected.map((d) => d.toLowerCase())).size
  const breadth = Math.round((categories.length / 8) * 100)

  const highlights: string[] = []
  if (total >= 8 && total <= 30) highlights.push(`Good skill count (${total} skills) covering multiple areas.`)
  else if (total > 30) highlights.push(`Large skill list (${total} skills). Consider trimming to the most relevant ones to stay focused.`)
  else if (total < 5) highlights.push(`Only ${total} skills detected. Add the core technologies you use day to day.`)
  if (hasLevels) highlights.push("Skill proficiency levels are indicated.")
  if (isGrouped) highlights.push("Skills are logically grouped into categories.")
  if (isFlat) highlights.push("Skills appear as a single flat list. Group them into categories such as Languages, Frameworks, Databases and Cloud.")

  return {
    detected,
    grouped,
    categories,
    total,
    unique: uniqueCount,
    levels: hasLevels ? 1 : 0,
    breadth,
    missingIndustrySkills,
    highlights,
  }
}

export function scoreSkills(skills: SkillAnalysis, jobDescription?: string): CategoryInput {
  const { detected, categories, total, levels, breadth, missingIndustrySkills } = skills
  let score = 0

  if (total >= 8 && total <= 30) score += 30
  else if (total > 0) score += 15

  if (categories.length >= 3) score += 20
  else if (categories.length === 2) score += 12
  else if (categories.length === 1) score += 6

  if (breadth >= 60) score += 15
  else score += Math.round(breadth / 4)

  if (levels) score += 5

  const hasDatabase = detected.some((s) => /(sql|postgres|mysql|mongo|redis|db)/i.test(s))
  const hasCloud = detected.some((s) => /(aws|azure|gcp|docker|kubernetes|cloud)/i.test(s))
  const hasTesting = detected.some((s) => /(jest|pytest|cypress|testing|test)/i.test(s))
  if (hasDatabase) score += 5
  if (hasCloud) score += 5
  if (hasTesting) score += 5

  if (jobDescription) {
    const jd = jobDescription.toLowerCase()
    const hits = detected.filter((s) => jd.includes(s.toLowerCase()))
    if (detected.length > 0) score += Math.min(15, Math.round((hits.length / Math.max(5, detected.length)) * 15))
  }

  let feedback = ""
  if (total === 0) feedback = "No technical skills detected. List the programming languages, frameworks, databases and tools you use."
  else if (score >= 75) feedback = "Well organized skills section with good breadth across multiple technical categories."
  else if (score >= 50) feedback = "Skills are listed but could be better organized. Group them by category and highlight database, cloud and testing experience."
  else feedback = "Expand the skills section: add core technologies, group them by category and include databases, cloud platforms and testing tools."

  return {
    key: "skills",
    name: "Skills Presentation",
    weight: 15,
    score: clamp(score),
    feedback,
    details: { total, categories: categories.length, breadth, missingIndustrySkills: missingIndustrySkills.slice(0, 5) },
  }
}
