import type {
  ResumeData,
  ParsabilityReport,
  EssentialCheck,
  ResumeSectionFindings,
  ImpactReport,
  CompatibilityScore,
  CompatibilityPenalty,
} from "@/types"
import type { KeywordReport, ExperienceAnalysis, SkillAnalysis, ProjectAnalysis } from "./types"
import type { EnhancedEntityMatch } from "./matching"
import type { ParsedJobDescription } from "./jd"
import type { SeniorityReport } from "./seniority"
import { CATEGORY_WEIGHTS } from "./config"
import { effectiveWeights } from "./scoring"
import { clamp, tokenize } from "./helpers"
import { scoreSkills } from "./engines/skills"
import { scoreProjects } from "./engines/projects"

/**
 * Original deterministic ATS compatibility presentation layer.
 *
 * This module does NOT compute the canonical numeric score. The canonical
 * score is produced by the weighted engine (src/lib/ats/scoring.ts →
 * weightedFinalScore) from the categories configured in config.ts. This
 * module derives an auditable 13-dimension breakdown, explanations,
 * penalties, warnings and recommendations from the SAME deterministic
 * analyses, so the numbers always match the engine and are fully
 * explainable. The breakdown weights are informational: they point to the
 * canonical category each dimension primarily derives from. No LLM, no
 * random value, no external ATS API is involved anywhere in this file.
 */

export interface CompatibilityInput {
  resume: ResumeData
  rawText: string
  hasJd: boolean
  overall: number
  jd?: ParsedJobDescription
  jobMatch?: EnhancedEntityMatch
  parsability: { score: number; report: ParsabilityReport }
  essentials: { score: number; checks: EssentialCheck[] }
  sections: { score: number; findings: ResumeSectionFindings }
  impact: { score: number; report: ImpactReport }
  content: { weakPhrases: string[]; buzzwords: string[] }
  seniority: SeniorityReport
  skills: SkillAnalysis
  projects: ProjectAnalysis
  experience: ExperienceAnalysis
  keywordReport: KeywordReport
  keywordScore: number
  experienceRelevanceScore: number
}

function weightFor(category: string, hasJd: boolean): number {
  const w = effectiveWeights(hasJd)[category] ?? CATEGORY_WEIGHTS[category] ?? 0
  return Math.round(w * 100) / 100
}

function scoreContactInformation(
  resume: ResumeData,
  parsability: ParsabilityReport
): { score: number; missing: string[]; explanation: string } {
  const name = (resume.personalInfo?.name ?? "").trim()
  const email = resume.personalInfo?.email ?? ""
  const phone = resume.personalInfo?.phone ?? ""
  const profileLink = resume.personalInfo?.linkedin || resume.personalInfo?.github || resume.personalInfo?.portfolio

  let pts = 0
  const missing: string[] = []
  if (name.length >= 2) pts += 25
  else missing.push("name")
  if (/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) pts += 25
  else missing.push("email")
  if (phone) pts += 25
  else missing.push("phone")
  if (profileLink || parsability.contactReadable) pts += 25
  else missing.push("profile link")

  const found = 4 - missing.length
  return {
    score: pts,
    missing,
    explanation: `Contact details detected: ${found} of 4 (name, email, phone, profile link).`,
  }
}

function scoreFormatting(rawText: string): { score: number; issues: string[]; explanation: string } {
  const text = rawText ?? ""
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  let score = 100
  const issues: string[] = []

  if (lines.some((l) => l.includes("\t"))) {
    score -= 15
    issues.push("Multi-column or tabbed layout detected; some ATS parsers read columns in the wrong order.")
  }
  if (lines.filter((l) => l.split(/\s{2,}/).length >= 4 && l.length < 80).length > 0) {
    score -= 10
    issues.push("Table-like rows detected.")
  }
  if (/<(?:tspan|text|textbox|rect|flowRoot)/.test(text)) {
    score -= 20
    issues.push("Vector or text-box artifacts detected.")
  }
  if ((text.match(/\uFFFD/g) ?? []).length > 5) {
    score -= 20
    issues.push("Encoding-damaged characters present.")
  }
  if (lines.length <= 3 && tokenize(text).length > 400) {
    score -= 15
    issues.push("Text extracted as a single unreadable block.")
  }
  if (/(no text|cannot extract|unable to parse|scan failed|\[image\]|\[scanned\])/i.test(text)) {
    score -= 30
    issues.push("Text extraction failed or returned an image-only placeholder.")
  }

  score = clamp(score)
  const explanation = issues.length === 0 ? "No major layout or formatting problems detected." : `Formatting issues detected: ${issues[0]}`
  return { score, issues, explanation }
}

function scoreMissingInformation(
  essentials: { checks: EssentialCheck[] },
  sections: ResumeSectionFindings
): { score: number; missing: string[]; explanation: string } {
  let score = 100
  const missing: string[] = []
  const highFails = essentials.checks.filter((c) => c.status === "fail" && c.severity === "high")
  for (const c of highFails.slice(0, 3)) {
    score -= 20
    missing.push(c.label)
  }
  const core = ["Contact Information", "Professional Summary / Objective", "Work Experience", "Education", "Skills"]
  for (const s of sections.missing) {
    if (core.includes(s)) {
      score -= 10
      missing.push(s)
    }
  }
  score = clamp(score)
  const explanation = missing.length === 0 ? "No critical information is missing." : `Missing important information: ${missing.slice(0, 3).join("; ")}.`
  return { score, missing, explanation }
}

function skillsExplanation(jd: ParsedJobDescription | undefined, skills: SkillAnalysis, jobMatch?: EnhancedEntityMatch): string {
  if (jd && jobMatch) {
    const matched = jobMatch.matchedSkills.filter((s) => jd.hardSkills.some((h) => h.name.toLowerCase() === s.toLowerCase())).length
    return `Skills from the job description matched: ${matched} of ${jd.hardSkills.length}.`
  }
  return `Unique technical skills detected: ${skills.unique} across ${skills.categories.length} categories.`
}

function parsingExplanation(parsability: { score: number; report: ParsabilityReport }): string {
  const failed = parsability.report.issues.length
  return `Resume text parsed at ${parsability.report.parseRate}% with ${failed} check(s) flagged (${parsability.report.textExtractable ? "text extractable" : "text not fully extractable"}).`
}

function sectionExplanation(sections: { score: number; findings: ResumeSectionFindings }): string {
  return `${sections.findings.present.length} of 11 standard sections recognized; missing: ${sections.findings.missing.slice(0, 4).join(", ") || "none"}.`
}

function keywordExplanation(report: KeywordReport, hasJd: boolean): string {
  if (!hasJd) return "No job description provided — JD keyword match was not evaluated."
  const total = report.present.length + report.missing.length
  return `${report.present.length} of ${total} job-description terms identified (${report.coverage}% coverage).`
}

function experienceExplanation(score: number, experience: ExperienceAnalysis, seniority: SeniorityReport): string {
  return `Relevance ${score}/100 — ${experience.entries} role(s), ${experience.metricsCount} metric(s), ${seniority.yearsOfExperience} year(s) of experience detected.`
}

function educationExplanation(jobMatch: EnhancedEntityMatch | undefined, jd: ParsedJobDescription | undefined, hasJd: boolean): string {
  if (!hasJd || !jobMatch) return "No job description provided — education relevance was not evaluated."
  const deg = jd?.education?.degree ? ` (JD mentions ${jd.education.degree})` : ""
  return `Education fit ${jobMatch.educationFit}/100${deg}.`
}

function projectExplanation(projects: ProjectAnalysis): string {
  return `${projects.count} project(s) detected; ${projects.withLinks} with links; complexity ${projects.complexity}/100, business impact ${projects.businessImpact}/100.`
}

export function buildCompatibilityScore(input: CompatibilityInput): CompatibilityScore {
  const {
    resume,
    rawText,
    hasJd,
    overall,
    jd,
    jobMatch,
    parsability,
    essentials,
    sections,
    impact,
    content,
    seniority,
    skills,
    projects,
    experience,
    keywordReport,
    keywordScore,
    experienceRelevanceScore,
  } = input

  const contact = scoreContactInformation(resume, parsability.report)
  const formatting = scoreFormatting(rawText)
  const missingInfo = scoreMissingInformation(essentials, sections.findings)
  const skillsCat = scoreSkills(skills, hasJd && jd ? jd.rawText : undefined)
  const projectsCat = scoreProjects(projects)

  const breakdown = [
    {
      key: "parsing",
      label: "Parsing & Readability",
      score: parsability.score,
      status: "evaluated" as const,
      weight: weightFor("ATS Parsability", hasJd),
      weightBasis: "ATS Parsability",
      explanation: parsingExplanation(parsability),
    },
    {
      key: "sectionCompleteness",
      label: "Section Completeness",
      score: sections.score,
      status: "evaluated" as const,
      weight: weightFor("Section Completeness", hasJd),
      weightBasis: "Section Completeness",
      explanation: sectionExplanation(sections),
    },
    {
      key: "contactInformation",
      label: "Contact Information",
      score: contact.score,
      status: "evaluated" as const,
      weight: weightFor("ATS Essentials", hasJd),
      weightBasis: "ATS Essentials",
      explanation: contact.explanation,
    },
    {
      key: "skills",
      label: "Skills",
      score: skillsCat.score,
      status: "evaluated" as const,
      weight: hasJd ? weightFor("Keyword & Skill Match", hasJd) : 0,
      weightBasis: hasJd ? "Keyword & Skill Match" : "informational",
      explanation: skillsExplanation(jd, skills, jobMatch),
    },
    {
      key: "keywordMatch",
      label: "JD Keyword Match",
      score: hasJd ? keywordScore : 0,
      status: hasJd ? ("evaluated" as const) : ("not-applicable" as const),
      weight: hasJd ? weightFor("Job Description Alignment", hasJd) : 0,
      weightBasis: hasJd ? "Job Description Alignment" : "informational",
      explanation: keywordExplanation(keywordReport, hasJd),
    },
    {
      key: "experienceRelevance",
      label: "Experience Relevance",
      score: experienceRelevanceScore,
      status: "evaluated" as const,
      weight: weightFor("Experience Relevance", hasJd),
      weightBasis: "Experience Relevance",
      explanation: experienceExplanation(experienceRelevanceScore, experience, seniority),
    },
    {
      key: "jobTitleRelevance",
      label: "Job Title Relevance",
      score: hasJd && jobMatch ? jobMatch.jobTitleMatch : 0,
      status: hasJd && jobMatch ? ("evaluated" as const) : ("not-applicable" as const),
      weight: hasJd ? weightFor("Seniority & Role Fit", hasJd) : 0,
      weightBasis: hasJd ? "Seniority & Role Fit" : "informational",
      explanation:
        hasJd && jobMatch && jd
          ? `Job title "${jd.title}" compared to the resume's roles; matched at ${jobMatch.jobTitleMatch}/100.`
          : "No job description provided — job title relevance was not evaluated.",
    },
    {
      key: "educationRelevance",
      label: "Education Relevance",
      score: hasJd && jobMatch ? jobMatch.educationFit : 0,
      status: hasJd && jobMatch ? ("evaluated" as const) : ("not-applicable" as const),
      weight: hasJd ? weightFor("Job Description Alignment", hasJd) : 0,
      weightBasis: hasJd ? "Job Description Alignment" : "informational",
      explanation: educationExplanation(jobMatch, jd, hasJd),
    },
    {
      key: "projectRelevance",
      label: "Project Relevance",
      score: projectsCat.score,
      status: "evaluated" as const,
      weight: 0,
      weightBasis: "informational",
      explanation: projectExplanation(projects),
    },
    {
      key: "formatting",
      label: "ATS-Friendly Formatting",
      score: formatting.score,
      status: "evaluated" as const,
      weight: 0,
      weightBasis: "ATS Parsability",
      explanation: formatting.explanation,
    },
    {
      key: "achievementSignals",
      label: "Achievement & Impact Signals",
      score: impact.score,
      status: "evaluated" as const,
      weight: weightFor("Achievement & Impact", hasJd),
      weightBasis: "Achievement & Impact",
      explanation: `Measurable achievements detected: ${impact.report.metricCount} metric(s) across ${impact.report.metricTypes.length} type(s).`,
    },
    {
      key: "keywordStuffing",
      label: "Keyword Stuffing Penalty",
      score: keywordReport.stuffing ? 40 : 100,
      status: "evaluated" as const,
      weight: 0,
      weightBasis: "penalty",
      explanation: keywordReport.stuffing
        ? "Repetitive keyword usage detected; no extra credit is given for repeated occurrences and a penalty applies."
        : "No unnatural keyword repetition detected.",
    },
    {
      key: "missingInformation",
      label: "Missing Important Information",
      score: missingInfo.score,
      status: "evaluated" as const,
      weight: weightFor("ATS Essentials", hasJd),
      weightBasis: "ATS Essentials",
      explanation: missingInfo.explanation,
    },
  ]

  const penalties: CompatibilityPenalty[] = []
  if (keywordReport.stuffing) {
    penalties.push({
      key: "keyword-stuffing",
      label: "Keyword stuffing penalty",
      points: 10,
      detail: "Repetitive keyword usage detected; repeated occurrences earn no additional credit.",
    })
  }
  if (keywordReport.duplicates.length > 0) {
    penalties.push({
      key: "keyword-repetition",
      label: "Keyword repetition",
      points: Math.min(15, keywordReport.duplicates.length * 3),
      detail: `${keywordReport.duplicates.length} term(s) repeated unusually often (${keywordReport.duplicates
        .slice(0, 3)
        .map((d) => `"${d.keyword}" x${d.count}`)
        .join(", ")}).`,
    })
  }
  if (content.weakPhrases.length > 0) {
    penalties.push({
      key: "weak-phrases",
      label: "Weak phrasing",
      points: Math.min(12, content.weakPhrases.length * 3),
      detail: `Weak phrases: ${content.weakPhrases.slice(0, 4).join(", ")}.`,
    })
  }
  if (content.buzzwords.length > 0) {
    penalties.push({
      key: "buzzwords",
      label: "Vague buzzwords",
      points: Math.min(8, content.buzzwords.length * 2),
      detail: `Vague buzzwords: ${content.buzzwords.slice(0, 4).join(", ")}.`,
    })
  }

  const warnings: string[] = []
  if (keywordReport.stuffing) warnings.push("Possible keyword stuffing detected — repetition is penalized and repeated terms do not increase the score.")
  if (parsability.report.parseRate < 70) warnings.push(`The resume parsed at only ${parsability.report.parseRate}% — ATS systems may drop or scramble information.`)
  if (parsability.report.imageOnly) warnings.push("The document appears to be image-only; most ATS parsers cannot read scanned or flattened resumes.")
  for (const i of formatting.issues.slice(0, 3)) warnings.push(i)
  for (const s of sections.findings.missing.slice(0, 3)) warnings.push(`Missing section: ${s}.`)
  if (contact.missing.includes("email")) warnings.push("No valid email address found.")
  if (missingInfo.missing.length > 0) warnings.push(`Important information may be missing: ${missingInfo.missing.slice(0, 3).join("; ")}.`)

  const recommendations: string[] = []
  const seenRec = new Set<string>()
  const push = (r: string) => {
    if (!seenRec.has(r)) {
      seenRec.add(r)
      recommendations.push(r)
    }
  }

  if (hasJd && jd) {
    const matchedLower = new Set((jobMatch?.matchedSkills ?? []).map((s) => s.toLowerCase()))
    for (const req of jd.requiredSkills.slice(0, 3)) {
      if (!matchedLower.has(req.name.toLowerCase())) push(`Add ${req.name} because it is listed as a required JD skill.`)
    }
    for (const pref of jd.preferredSkills.slice(0, 2)) {
      if (!matchedLower.has(pref.name.toLowerCase())) push(`Consider adding ${pref.name} (listed as a preferred JD skill).`)
    }
  }
  if (rawText.includes("\t")) push("Your resume contains a two-column layout that may reduce parsing reliability.")
  if (skills.categories.length <= 1 && skills.detected.length > 3) push("Move Technical Skills into a clearly labeled Skills section.")
  if (impact.report.metricCount === 0) push("Add measurable achievements to your recent experience (percentages, revenue, time saved, or scale).")
  if (sections.findings.missing.includes("Professional Summary / Objective")) push("Add a professional summary tailored to the target role.")
  if (sections.findings.missing.includes("Work Experience")) push("Add a Work Experience section with role titles, companies, dates, and achievements.")
  if (contact.missing.includes("email")) push("Add a professional email address so recruiters can reach you.")
  if (keywordReport.stuffing) push("Remove unnatural keyword repetition and write naturally while keeping relevant terms.")
  if (content.weakPhrases.length > 0) push(`Replace weak phrasing such as "${content.weakPhrases[0]}" with action verbs and results.`)
  if (recommendations.length === 0) push("No specific issues detected — keep tailoring each resume to the target role.")

  const matchedKeywords = keywordReport.present.map((k) => k.keyword)
  const missingKeywords = keywordReport.missing.map((k) => k.keyword)
  const matchedSkills = hasJd && jobMatch ? jobMatch.matchedSkills : skills.detected
  const missingSkills = hasJd && jobMatch ? jobMatch.missingSkills : skills.missingIndustrySkills

  return {
    overallScore: overall,
    engine: "deterministic-compatibility-v1",
    breakdown,
    matchedKeywords,
    missingKeywords,
    matchedSkills,
    missingSkills,
    keywordCoverage: keywordReport.coverage,
    penalties,
    warnings: [...new Set(warnings)].slice(0, 6),
    recommendations: recommendations.slice(0, 8),
  }
}
