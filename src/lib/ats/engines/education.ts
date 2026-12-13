import type { ResumeData } from "@/types"
import { clamp } from "../helpers"
import { DEGREE_KEYWORDS } from "../lexicon"
import type { CategoryInput } from "../types"

function extractEducationText(resume: ResumeData, rawText: string): string {
  if (resume.education && resume.education.length > 0) {
    return resume.education
      .flatMap((e) => [e.institution ?? "", e.degree ?? "", e.field ?? "", e.startDate ?? "", e.endDate ?? "", e.gpa ?? "", ...(e.highlights ?? [])])
      .join("\n")
  }
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  const out: string[] = []
  let capture = false
  for (const line of lines) {
    if (/^(education|academic\s+background|academic\s+history|educational\s+qualifications|schooling):?$/i.test(line)) {
      capture = true
      continue
    }
    if (capture) {
      if (/^(experience|work\s+experience|skills|projects|certifications|achievements|awards|languages|references):?$/i.test(line)) break
      out.push(line)
    }
  }
  return out.join("\n")
}

export function scoreEducation(resume: ResumeData, rawText: string): CategoryInput {
  const eduText = extractEducationText(resume, rawText)
  const parsed = resume.education?.length ?? 0
  const entries = parsed > 0 ? parsed : eduText.length > 0 ? 1 : 0
  let score = 0

  if (entries > 0) score += 30
  const hasDegree = DEGREE_KEYWORDS.some((d) => new RegExp(`\\b${d.replace(/\./g, "\\.")}`, "i").test(eduText))
  if (hasDegree) score += 20

  const hasField = /(computer|software|engineering|science|information|technology|math|statistics|business|data)/i.test(eduText)
  if (hasField) score += 20

  const hasInstitution = /(university|college|institute|school|academy|polytechnic)/i.test(eduText)
  if (hasInstitution) score += 10

  const hasGpa = /gpa[\s:]*\d|(?:[0-9]\.[0-9])\s*\/\s*[0-9]|(?:[0-9]\.[0-9])\s*out of/i.test(eduText)
  if (hasGpa) score += 10

  const hasDates = /\b(19|20)\d{2}\b/.test(eduText)
  if (hasDates) score += 10

  const hasHonors = /(honor|distinction|magna|cum laude|merit|scholarship|dean)/i.test(eduText)
  if (hasHonors) score += 10

  let feedback = ""
  if (entries === 0) feedback = "No education section found. Include your degree, major, institution and graduation year."
  else if (score >= 75) feedback = "Complete education section with degree, field of study, institution and dates."
  else if (score >= 45) feedback = "Education is listed but incomplete. Add your graduation year and any honors or relevant coursework."
  else feedback = "Fill out the education section with your degree, major, institution, dates and GPA if it is strong."

  return {
    key: "education",
    name: "Education",
    weight: 5,
    score: clamp(score),
    feedback,
    details: { entries, hasDegree, hasInstitution, hasDates, hasGpa },
  }
}
