import type { ParsabilityReport, EssentialCheck, ResumeSectionFindings } from "@/types"
import type { ScoreCategoryResult } from "./scoring"

export interface AtsReport {
  topStrengths: string[]
  criticalIssues: string[]
  improvementActions: string[]
}

export interface ReportInput {
  categories: ScoreCategoryResult[]
  parsability: ParsabilityReport
  essentials: EssentialCheck[]
  sections: ResumeSectionFindings
  impact: { metricCount: number; impactScore: number }
  content: { issues: string[]; score: number }
  seniority: { score: number; yearsOfExperience: number; highestTitle: string }
  missingKeywords: string[]
  missingSkills: string[]
}

const CORE_SECTIONS = ["Contact Information", "Professional Summary / Objective", "Work Experience", "Education", "Skills"]

export function buildAtsReport(input: ReportInput): AtsReport {
  const strengths: string[] = []
  const issues: string[] = []
  const actions: string[] = []

  const sortedCats = [...input.categories].sort((a, b) => b.score - a.score)
  const highCats = sortedCats.filter((c) => c.score >= 80)
  const lowCats = sortedCats.filter((c) => c.score < 60)

  for (const c of highCats.slice(0, 3)) {
    strengths.push(`${c.name} is a strength (${c.score}/100).`)
  }

  if (input.parsability.parseRate >= 90) strengths.push("Excellent machine-readability — the resume text parses cleanly.")
  else if (input.parsability.parseRate >= 70) strengths.push(`Machine-readable text layout — the ATS simulation parsed ${input.parsability.parseRate}% of the document.`)
  else if (input.parsability.parseRate < 60) issues.push("The resume does not parse cleanly; ATS may scramble or drop information.")

  if (input.parsability.textExtractable) strengths.push("Document text is fully extractable, so an ATS can read it without OCR.")
  if (input.parsability.imageOnly) issues.push("The document appears to be an image-only file; ATS parsers cannot reliably read scanned or flattened resumes.")

  const essentialsById = new Map(input.essentials.map((e) => [e.id, e]))
  if (essentialsById.get("contact-name")?.status === "pass") strengths.push("Candidate name is present and easy for an ATS to identify.")
  if (essentialsById.get("contact-email")?.status === "pass") strengths.push("A valid email address is present for recruiter contact.")
  if (essentialsById.get("contact-phone")?.status === "pass") strengths.push("A phone number is present for recruiter contact.")
  if (essentialsById.get("single-column")?.status === "pass") strengths.push("Single-column layout keeps the reading order predictable for ATS parsers.")
  if (essentialsById.get("length")?.status === "pass") strengths.push("Resume length is within the 1-3 page range ATS parsers handle best.")
  if (input.sections.duplicates.length === 0) strengths.push("No duplicate section headings detected.")

  if (input.impact.metricCount >= 3) strengths.push(`Strong quantified impact — ${input.impact.metricCount} measurable metrics found.`)
  else if (input.impact.metricCount === 0) issues.push("Achievements are not quantified — no percentages, dollar amounts, or scale figures found.")

  const presentCount = CORE_SECTIONS.filter((s) => input.sections.present.includes(s)).length
  if (presentCount >= 5) strengths.push(`Complete section coverage — all ${CORE_SECTIONS.length} core sections are present.`)
  else if (presentCount >= 3) strengths.push(`${presentCount} of ${CORE_SECTIONS.length} core sections are present (contact, summary, experience, education, skills).`)
  else if (presentCount <= 2) issues.push(`Only ${presentCount} of ${CORE_SECTIONS.length} core sections are present.`)

  if (input.content.score >= 85 && input.content.issues.length === 0) strengths.push("Clean, professional writing with no obvious grammar or style issues.")
  if (input.seniority.yearsOfExperience >= 5) strengths.push(`Solid professional experience — ${input.seniority.yearsOfExperience} years detected.`)
  if (input.seniority.highestTitle) strengths.push(`Career anchored by the title "${input.seniority.highestTitle}".`)

  if (strengths.length === 0) strengths.push("Clear and consistent career history.")

  for (const c of lowCats.slice(0, 4)) {
    issues.push(`${c.name} scores low (${c.score}/100).`)
  }

  for (const s of input.sections.missing.slice(0, 3)) {
    issues.push(`Missing section: ${s}.`)
  }
  for (const s of input.sections.incomplete.slice(0, 2)) {
    issues.push(`Incomplete section: ${s}.`)
  }

  const highFails = input.essentials.filter((e) => e.status === "fail" && e.severity === "high")
  for (const e of highFails.slice(0, 3)) issues.push(e.explanation)

  for (const issue of input.content.issues.slice(0, 3)) issues.push(issue)

  if (input.missingSkills.length > 0) {
    issues.push(`Missing critical skills for the target role: ${input.missingSkills.slice(0, 5).join(", ")}.`)
  }

  const uniqueIssues = [...new Set(issues)].slice(0, 5)

  if (input.missingKeywords.length > 0) {
    actions.push(`Add missing keywords and skills: ${input.missingKeywords.slice(0, 8).join(", ")}.`)
  }
  if (input.sections.missing.includes("Professional Summary / Objective")) {
    actions.push("Add a 2-3 sentence professional summary tailored to the target role.")
  }
  if (input.sections.missing.includes("Work Experience")) {
    actions.push("Add a Work Experience section with role titles, companies, dates, and achievements.")
  }
  if (input.sections.missing.includes("Skills")) {
    actions.push("Add a dedicated Skills section listing your technical and professional skills.")
  }
  if (input.sections.missing.includes("Education")) {
    actions.push("Add an Education section with degrees, institutions, and dates.")
  }
  if (input.impact.metricCount === 0) {
    actions.push("Quantify achievements with concrete numbers — percentages, dollar amounts, time saved, or scale.")
  }
  if (input.parsability.parseRate < 70) {
    for (const issue of input.parsability.issues.slice(0, 3)) actions.push(`Fix parsing issue: ${issue}.`)
  }
  if (input.parsability.imageOnly) {
    actions.push("Re-export the resume as a selectable-text PDF — never submit a scanned or flattened file.")
  }
  for (const e of highFails.slice(0, 2)) actions.push(e.recommendation)
  if (input.content.issues.length > 0) {
    actions.push("Revise content quality: " + input.content.issues[0])
  }
  if (actions.length === 0) actions.push("Keep tailoring each resume to the specific job description for the best results.")

  return {
    topStrengths: [...new Set(strengths)].slice(0, 5),
    criticalIssues: uniqueIssues,
    improvementActions: [...new Set(actions)].slice(0, 6),
  }
}
