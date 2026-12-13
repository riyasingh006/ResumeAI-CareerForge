import type {
  ResumeData,
  ScoreCategory,
  EssentialCheck,
  ResumeSectionFindings,
  ParsabilityReport,
  ImpactReport,
  AIAnalysis,
} from "@/types"
import type { GrammarReport, ProjectAnalysis, ExperienceAnalysis, SkillAnalysis, ResumeUnderstanding } from "./types"
import type { AtsReport } from "./report"
import type { ContentQualityReport } from "./content-quality"
import type { RecruiterCheck } from "./recruiter"
import type { SeniorityReport } from "./seniority"
import { clamp } from "./helpers"
import { effectiveWeights, weightedFinalScore, scoreBand, type ScoreCategoryResult } from "./scoring"

export interface NewAnalysisInput {
  resume: ResumeData
  rawText: string
  hasJd: boolean
  parsability: { report: ParsabilityReport; score: number }
  essentials: { checks: EssentialCheck[]; score: number }
  sections: { score: number; findings: ResumeSectionFindings }
  impact: { report: ImpactReport; score: number }
  content: ContentQualityReport
  recruiter: { score: number; checks: RecruiterCheck[] }
  seniority: SeniorityReport
  keywordScore: number
  alignmentScore: number
  experienceRelevanceScore: number
  understanding: ResumeUnderstanding
  grammar: GrammarReport
  projects: ProjectAnalysis
  experience: ExperienceAnalysis
  skills: SkillAnalysis
  report?: AtsReport
}

function feedbackFor(name: string, score: number): string {
  if (score >= 85) return `${name} is excellent.`
  if (score >= 70) return `${name} is solid. A few targeted refinements would help.`
  if (score >= 50) return `${name} is average. Improvement here will lift the overall score.`
  return `${name} needs significant attention.`
}

export function aggregateCategories(input: NewAnalysisInput): ScoreCategoryResult[] {
  const weights = effectiveWeights(input.hasJd)

  const values: Record<string, number> = {
    "ATS Parsability": input.parsability.score,
    "ATS Essentials": input.essentials.score,
    "Section Completeness": input.sections.score,
    "Keyword & Skill Match": input.keywordScore,
    "Job Description Alignment": input.alignmentScore,
    "Experience Relevance": input.experienceRelevanceScore,
    "Achievement & Impact": input.impact.score,
    "Content Quality": input.content.score,
    "Recruiter Readiness": input.recruiter.score,
    "Seniority & Role Fit": input.seniority.score,
  }

  const categories = input.hasJd
    ? ["ATS Parsability", "ATS Essentials", "Section Completeness", "Keyword & Skill Match", "Job Description Alignment", "Experience Relevance", "Achievement & Impact", "Content Quality", "Recruiter Readiness", "Seniority & Role Fit"]
    : ["ATS Parsability", "ATS Essentials", "Section Completeness", "Experience Relevance", "Achievement & Impact", "Content Quality", "Recruiter Readiness", "Seniority & Role Fit"]

  return categories.map((name) => ({
    name,
    score: values[name] ?? 0,
    weight: weights[name] ?? 0,
    feedback: feedbackFor(name, values[name] ?? 0),
  }))
}

export function buildOverall(categories: ScoreCategory[]): number {
  return weightedFinalScore(categories as ScoreCategoryResult[])
}

export function computeBreakdown(categories: ScoreCategoryResult[], finalScore: number) {
  const get = (name: string) => {
    const c = categories.find((cat) => cat.name === name)
    return c ? c.score : 0
  }
  return {
    parseability: get("ATS Parsability"),
    atsEssentials: get("ATS Essentials"),
    sectionCompleteness: get("Section Completeness"),
    keywordMatch: get("Keyword & Skill Match"),
    jobAlignment: get("Job Description Alignment"),
    experienceRelevance: get("Experience Relevance"),
    impact: get("Achievement & Impact"),
    contentQuality: get("Content Quality"),
    recruiterReadiness: get("Recruiter Readiness"),
    seniorityFit: get("Seniority & Role Fit"),
    finalScore,
  }
}

export const SALARY_ESTIMATE_UNAVAILABLE = "Salary estimate unavailable."

export interface InterviewReadinessInput {
  overall: number
  experienceRelevance: number
  impact: number
  content: number
  recruiter: number
  sectionsPresent: number
  skillsBreadth: number
  leadership: boolean
  years: number
  hasJd: boolean
  alignmentScore: number
  keywordScore: number
}

/**
 * Deterministic, explainable estimate of interview readiness built from real
 * analysis signals. The same resume + JD always yields the same value, and the
 * value varies with content quality, structure, skills breadth and alignment.
 */
export function computeInterviewReadiness(input: InterviewReadinessInput): number {
  let base =
    input.overall * 0.3 +
    input.experienceRelevance * 0.15 +
    input.impact * 0.1 +
    input.content * 0.1 +
    input.recruiter * 0.1 +
    Math.min(100, input.sectionsPresent * 6) * 0.1 +
    Math.min(100, input.skillsBreadth * 8) * 0.1 +
    (input.leadership ? 4 : 0) +
    Math.min(8, Math.floor(Math.max(0, input.years)) * 1.2)

  if (input.hasJd) {
    base = base * 0.7 + input.alignmentScore * 0.2 + input.keywordScore * 0.1
  }

  return Math.round(clamp(base, 5, 98))
}

export function buildAIAnalysis(
  input: NewAnalysisInput,
  categories: ScoreCategoryResult[],
  overall: number,
  matchPercentage?: number
): AIAnalysis {
  const { resume, understanding, grammar, parsability, essentials, impact, content, seniority, report, projects, experience, skills, sections } = input
  const name = resume.personalInfo?.name?.trim() || "the candidate"
  const firstName = name.split(/\s+/)[0] || "the candidate"

  const grammarSuggestions = grammar.issues.slice(0, 4).map((i) => i.explanation)
  const formattingSuggestions = parsability.report.issues.length > 0
    ? parsability.report.issues.slice(0, 4)
    : essentials.checks.filter((e) => e.status !== "pass").map((e) => e.recommendation).slice(0, 4)
  if (formattingSuggestions.length === 0) formattingSuggestions.push("Keep a clean single-column layout with consistent headings for best ATS parsing.")

  const hiringProbability = buildHiringProbability(input, overall, matchPercentage)

  return {
    professionalSummary: buildProfessionalSummary(firstName, understanding, skills.detected, seniority.highestTitle),
    strengths: buildStrengths(input),
    weaknesses: buildWeaknesses(input, categories, overall),
    grammarSuggestions,
    formattingSuggestions,
    achievementSuggestions: buildAchievementSuggestions(input, experience, impact.report),
    projectSuggestions: buildProjectSuggestions(projects),
    certificationSuggestions: buildCertificationSuggestions(skills.detected),
    internshipSuggestions: buildInternshipSuggestions(understanding, experience),
    salaryEstimate: SALARY_ESTIMATE_UNAVAILABLE,
    interviewReadinessScore: understanding.interviewReadiness,
    hiringProbability,
    resumeRanking: buildRanking(overall),
    recruiterImpression: buildImpression(input, overall, understanding, sections.findings.present),
    resumeQuality: overall,
  }
}

function buildHiringProbability(input: NewAnalysisInput, overall: number, matchPercentage?: number): number {
  const { alignmentScore, keywordScore, experienceRelevanceScore, impact, content, seniority } = input
  if (matchPercentage !== undefined) {
    const raw =
      overall * 0.35 +
      alignmentScore * 0.25 +
      keywordScore * 0.15 +
      experienceRelevanceScore * 0.1 +
      impact.score * 0.05 +
      content.score * 0.05 +
      seniority.score * 0.05
    return Math.round(clamp(raw))
  }
  const raw =
    overall * 0.55 +
    experienceRelevanceScore * 0.15 +
    impact.score * 0.1 +
    content.score * 0.1 +
    seniority.score * 0.1
  return Math.round(clamp(raw))
}

function buildProfessionalSummary(firstName: string, understanding: ResumeUnderstanding, skills: string[], highestTitle: string): string {
  const { careerLevel, candidateDomain, yearsOfExperience, technicalStack } = understanding
  const stack = technicalStack.slice(0, 5).join(", ") || "modern technologies"
  const role = highestTitle.trim()
  const yearsText = yearsOfExperience > 0 ? ` with ${formatExperienceYears(yearsOfExperience)} of experience` : ""
  if (role) {
    return `${firstName} is a ${role} (${careerLevel.toLowerCase()}) focused on ${candidateDomain.toLowerCase()}${yearsText}. Core strengths include ${stack}.`
  }
  return `${firstName} is a ${careerLevel.toLowerCase()} professional focused on ${candidateDomain.toLowerCase()}${yearsText}. Core strengths include ${stack}.`
}

function formatExperienceYears(years: number): string {
  if (years >= 1) return `${Math.round(years)} years`
  return years > 0 ? `${Math.round(years * 10) / 10} years` : "0 years"
}

function buildStrengths(input: NewAnalysisInput): string[] {
  const strengths: string[] = []
  const { understanding, experience, projects, impact, content, report, sections, skills } = input
  if (understanding.leadership) strengths.push("Demonstrated leadership and ownership in past roles")
  if (experience.metricsCount >= 3) strengths.push(`Quantified impact with ${experience.metricsCount} measurable results in work experience`)
  if (impact.report.metricCount >= 3) strengths.push(`Strong quantified achievements (${impact.report.metricCount} metrics detected)`)
  if (experience.technicalDepth >= 40) strengths.push("Strong technical depth evidenced by specific technologies in experience")
  if (projects.count >= 2) strengths.push(`Hands-on portfolio with ${projects.count} projects covering ${projects.coverage.join(", ")}`)
  if (report?.topStrengths.length) strengths.push(...report.topStrengths.slice(0, 2))
  if (understanding.topSkills.length >= 6) strengths.push(`Broad skill coverage across ${understanding.topSkills.length} technologies`)
  if (content.score >= 85) strengths.push("Clean, professional writing throughout")
  if (sections.findings.present.length >= 8) strengths.push(`Complete structure with ${sections.findings.present.length} sections present`)
  if (strengths.length === 0) strengths.push("Clear and consistent career history")
  return [...new Set(strengths)].slice(0, 5)
}

function buildWeaknesses(input: NewAnalysisInput, categories: ScoreCategoryResult[], overall: number): string[] {
  const weaknesses: string[] = []
  const lowest = [...categories].sort((a, b) => a.score - b.score).slice(0, 3)
  for (const cat of lowest) {
    if (cat.score < 60) weaknesses.push(`Weak area: ${cat.name} (${cat.score}/100).`)
  }
  if (overall < 60) weaknesses.push("Overall ATS score is below the competitive threshold of 75+")
  if (input.sections.findings.missing.includes("Professional Summary / Objective")) weaknesses.push("Missing a professional summary, which is often the first thing a recruiter reads")
  if (input.sections.findings.missing.includes("Achievements / Awards")) weaknesses.push("No dedicated achievements section to showcase awards and recognition")
  if (input.impact.report.metricCount === 0) weaknesses.push("Achievements are not quantified with numbers, percentages, or scale")
  if (input.recruiter.score < 60) weaknesses.push("Recruiter-readiness factors need work (structure, clarity, or completeness)")
  if (weaknesses.length === 0) weaknesses.push("No major weaknesses detected; maintain this quality across new applications")
  return [...new Set(weaknesses)].slice(0, 4)
}

function buildAchievementSuggestions(input: NewAnalysisInput, experience: ExperienceAnalysis, impact: ImpactReport): string[] {
  const suggestions: string[] = []
  if (impact.metricCount < 3) suggestions.push("Quantify at least 3 achievements with metrics (e.g. '% increase', '$ saved', 'X faster', 'served N users').")
  if (input.sections.findings.missing.includes("Achievements / Awards")) suggestions.push("Add an 'Achievements' section for awards, hackathon wins, scholarships or competitions.")
  if (!/\$\d|\d+%|\d+x/.test(input.resume.rawText)) suggestions.push("Add concrete numbers such as revenue impact, performance gains or user growth to highlight impact.")
  if (suggestions.length === 0) suggestions.push("Achievements are well quantified. Keep adding new metrics as you complete projects.")
  return suggestions
}

function buildProjectSuggestions(projects: ProjectAnalysis): string[] {
  const suggestions: string[] = []
  if (projects.count < 2) suggestions.push("Add at least 2-3 projects with a short description, tech stack and a link to the code or live demo.")
  if (projects.withLinks === 0) suggestions.push("Add GitHub or live demo links to every project so reviewers can verify the work.")
  if (projects.complexity < 50) suggestions.push("Describe technical complexity: scale (users, requests), performance numbers, or distributed system design.")
  if (projects.businessImpact < 50) suggestions.push("Frame projects by business impact (usage growth, time saved, revenue) to stand out.")
  if (suggestions.length === 0) suggestions.push("Project portfolio looks strong. Consider adding a link to a live deployment.")
  return suggestions
}

function buildCertificationSuggestions(skills: string[]): string[] {
  const suggestions: string[] = []
  const hasCloud = skills.some((s) => /aws|azure|gcp|cloud/i.test(s))
  const hasAI = skills.some((s) => /machine|tensorflow|pytorch|llm|ai/i.test(s))
  const hasData = skills.some((s) => /sql|data|pandas|spark/i.test(s))
  if (hasCloud) suggestions.push("Validate cloud skills with a certification such as AWS Certified Developer, Azure Developer or Google Cloud Associate.")
  if (hasAI) suggestions.push("Strengthen AI credibility with a certification like TensorFlow Developer, AWS Machine Learning Specialty or a Coursera Deep Learning specialization.")
  if (hasData) suggestions.push("Add a data certification such as Databricks Associate or Google Data Analytics Professional to back your data skills.")
  if (suggestions.length === 0) suggestions.push("Consider certifications relevant to your target role such as AWS, Azure, Google or Scrum/Agile to increase credibility.")
  return suggestions.slice(0, 3)
}

function buildInternshipSuggestions(understanding: ResumeUnderstanding, experience: ExperienceAnalysis): string[] {
  const suggestions: string[] = []
  if (understanding.hasInternships || experience.entries < 2) {
    suggestions.push("List internships or entry-level roles with 2-3 bullet points each, focusing on what you built and the outcome.")
    suggestions.push("Add a 'Projects' section to demonstrate practical ability if professional experience is limited.")
  } else {
    suggestions.push("Include your earliest internships even if brief, they show career progression and early exposure.")
  }
  return suggestions
}

function buildRanking(overall: number): string {
  const band = scoreBand(overall)
  return `${band} (${overall}/100) relative to ResumeAI evaluation bands`
}

function buildImpression(input: NewAnalysisInput, overall: number, understanding: ResumeUnderstanding, sectionPresent: string[]): string {
  const { impact, content, recruiter, sections } = input
  let impression: string
  if (overall >= 85) impression = "Exceptional resume that should perform well in automated screening and grab a recruiter's attention within seconds."
  else if (overall >= 70) impression = "Solid, well-structured resume. A few targeted improvements could push it into the top tier."
  else if (overall >= 55) impression = "Average resume. It covers the basics but lacks the quantified impact and keyword alignment of top candidates."
  else impression = "Below-average resume. Significant improvements to structure, metrics and keywords are needed to compete."

  if (impact.report.metricCount >= 3) impression += " Quantified achievements make the impact easy to assess at a glance."
  if (content.score < 60) impression += " Weak writing quality and cluttered content will work against it."
  if (sections.findings.missing.length > 0) impression += ` Missing sections (${sections.findings.missing.slice(0, 2).join(", ")}) reduce completeness.`
  if (recruiter.score >= 80 && overall < 70) impression += " Strong recruiter-readiness fundamentals partially offset the lower overall score."
  if (overall >= 70 && impact.report.metricCount < 3) impression += " Adding more quantified metrics would strengthen the impression further."
  return impression
}
