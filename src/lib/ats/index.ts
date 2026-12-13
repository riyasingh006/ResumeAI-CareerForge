import type { ATSScore, JobMatch, ResumeData, KeywordMatchInfo } from "@/types"
import { ANALYSIS_VERSION, RESUME_TOP_N_KEYWORDS } from "./config"
import { getCachedScore, setCachedScore, getCachedMatch, setCachedMatch, makeScoreCacheKey } from "./cache"
import { analyzeSkills } from "./engines/skills"
import { analyzeExperience } from "./engines/experience"
import { analyzeProjects } from "./engines/projects"
import { analyzeGrammar } from "./engines/grammar"
import { analyzeKeywords, scoreKeywords } from "./engines/keywords"
import { inferCandidateProfile, buildUnderstanding } from "./understanding"
import { extractEntityMatch, buildMatch, type EnhancedEntityMatch } from "./matching"
import type { ExperienceAnalysis } from "./types"
import { aggregateCategories, buildAIAnalysis, computeBreakdown, computeInterviewReadiness } from "./score"
import { weightedFinalScore, scoreBand, scoreLabel, scoreExplanation, type ScoreCategoryResult } from "./scoring"
import { analyzeParsability } from "./parsability"
import { analyzeEssentials } from "./essentials"
import { analyzeSectionsComplete } from "./sections"
import { analyzeImpact } from "./impact"
import { analyzeContentQuality } from "./content-quality"
import { analyzeRecruiterReadiness } from "./recruiter"
import { analyzeSeniority } from "./seniority"
import { buildAtsReport } from "./report"
import { parseJobDescription } from "./jd"
import { buildCompatibilityScore } from "./compatibility"

export interface AnalyzeOptions {
  jobDescription?: string
  useCache?: boolean
  version?: number
}

function scoreExperienceRelevance(
  experience: ExperienceAnalysis,
  yearsOfExperience: number,
  hasJd: boolean,
  jobMatch?: EnhancedEntityMatch
): number {
  let score = 0
  const entries = experience.entries
  if (entries === 0) score += 10
  else if (entries === 1) score += 40
  else if (entries <= 3) score += 65
  else score += 80

  score += Math.min(10, experience.metricsCount * 2)
  score += Math.round(experience.actionVerbRatio * 10)

  if (yearsOfExperience >= 6) score += 10
  else if (yearsOfExperience >= 3) score += 7
  else if (yearsOfExperience >= 1) score += 4

  if (hasJd && jobMatch) {
    score = Math.round(score * 0.5 + jobMatch.experienceFit * 0.5)
  }
  return Math.max(0, Math.min(100, score))
}

function scoreJobAlignment(jobMatch: EnhancedEntityMatch): number {
  const raw =
    (jobMatch.responsibilityMatch ?? 50) * 0.35 +
    (jobMatch.keywordSim ?? 50) * 0.25 +
    (jobMatch.jobTitleMatch ?? 50) * 0.2 +
    (jobMatch.educationFit ?? 50) * 0.1 +
    (jobMatch.certificationMatch ?? 50) * 0.1
  return Math.round(raw)
}

export function analyzeResume(resume: ResumeData, jobDescription?: string, options: AnalyzeOptions = {}): ATSScore {
  const rawText = resume.rawText ?? ""
  const useCache = options.useCache !== false
  const version = options.version ?? ANALYSIS_VERSION
  const cacheKey = makeScoreCacheKey(resume, jobDescription, version)

  if (useCache) {
    const cached = getCachedScore(cacheKey)
    if (cached) return cached
  }

  const hasJd = !!jobDescription && jobDescription.trim().length > 20

  const profile = inferCandidateProfile(resume, rawText)
  const experience = analyzeExperience(resume, rawText)
  const projects = analyzeProjects(resume, rawText)
  const skills = analyzeSkills(resume, rawText)
  const grammar = analyzeGrammar(resume, rawText)

  const parsability = analyzeParsability(resume, rawText)
  const essentials = analyzeEssentials(resume, rawText, parsability.report)
  const sections = analyzeSectionsComplete(resume, rawText)
  const impact = analyzeImpact(resume, rawText)
  const content = analyzeContentQuality(resume, rawText)
  const seniority = analyzeSeniority(resume, rawText, profile.years, undefined, profile.yearsReliable)

  const jobMatch = hasJd ? extractEntityMatch(resume, rawText, jobDescription) : undefined

  const keywordReport = analyzeKeywords(resume, rawText, profile.domain, hasJd ? jobDescription : undefined)
  const keywordCategory = scoreKeywords(keywordReport, resume, rawText, profile.domain, hasJd ? jobDescription : undefined)
  const keywordScore = Math.round(keywordCategory.score)

  const alignmentScore = jobMatch ? scoreJobAlignment(jobMatch) : 0
  const experienceRelevanceScore = scoreExperienceRelevance(experience, profile.years, hasJd, jobMatch)

  const recruiter = analyzeRecruiterReadiness(
    resume,
    rawText,
    parsability.report,
    content.issues.length,
    impact.report.metricCount
  )

  const understanding = buildUnderstanding(
    resume,
    rawText,
    profile.years,
    sections.findings.present,
    skills.detected,
    profile.domain
  )
  understanding.careerLevel = seniority.careerLevel
  understanding.hasInternships = /intern/i.test(rawText)

  const categoryResults: ScoreCategoryResult[] = aggregateCategories({
    resume,
    rawText,
    hasJd,
    parsability,
    essentials,
    sections,
    impact,
    content,
    recruiter,
    seniority,
    keywordScore,
    alignmentScore,
    experienceRelevanceScore,
    understanding,
    grammar,
    projects,
    experience,
    skills,
  })

  const overall = weightedFinalScore(categoryResults)
  const breakdown = computeBreakdown(categoryResults, overall)
  const band = scoreBand(overall)
  const label = scoreLabel(hasJd)

  understanding.interviewReadiness = computeInterviewReadiness({
    overall,
    experienceRelevance: experienceRelevanceScore,
    impact: impact.score,
    content: content.score,
    recruiter: recruiter.score,
    sectionsPresent: sections.findings.present.length,
    skillsBreadth: skills.detected.length,
    leadership: seniority.hasLeadership,
    years: profile.years,
    hasJd,
    alignmentScore,
    keywordScore,
  })

  const parsedJd = hasJd && jobDescription ? parseJobDescription(jobDescription) : undefined
  const compatibility = buildCompatibilityScore({
    resume,
    rawText,
    hasJd,
    overall,
    jd: parsedJd,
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
  })

  const report = buildAtsReport({
    categories: categoryResults,
    parsability: parsability.report,
    essentials: essentials.checks,
    sections: sections.findings,
    impact: { metricCount: impact.report.metricCount, impactScore: impact.score },
    content: { issues: content.issues, score: content.score },
    seniority: { score: seniority.score, yearsOfExperience: profile.years, highestTitle: seniority.highestTitle },
    missingKeywords: keywordReport.missing.slice(0, 15).map((k) => k.keyword),
    missingSkills: hasJd && jobMatch ? jobMatch.missingSkills.slice(0, 12) : skills.missingIndustrySkills.slice(0, 12),
  })

  const aiAnalysis = buildAIAnalysis(
    {
      resume,
      rawText,
      hasJd,
      parsability,
      essentials,
      sections,
      impact,
      content,
      recruiter,
      seniority,
      keywordScore,
      alignmentScore,
      experienceRelevanceScore,
      understanding,
      grammar,
      projects,
      experience,
      skills,
      report,
    },
    categoryResults,
    overall,
    hasJd && jobMatch ? jobMatch.overallMatch : undefined
  )

  const keywordIntelligence: KeywordMatchInfo[] = [...keywordReport.present, ...keywordReport.missing]
    .map((k): KeywordMatchInfo => ({
      keyword: k.keyword,
      matchType: k.matchType ?? (k.inResume ? "exact" : "missing"),
      importance: k.importance,
      evidence: k.evidence,
      source: k.source === "job" ? "job" : "industry",
    }))
    .slice(0, 40)

  const score: ATSScore = {
    overall,
    categories: categoryResults.map((c) => ({
      name: c.name,
      score: c.score,
      weight: c.weight,
      feedback: c.feedback,
    })),
    missingKeywords: keywordReport.missing.slice(0, RESUME_TOP_N_KEYWORDS).map((k) => k.keyword),
    missingSkills: hasJd && jobMatch ? jobMatch.missingSkills.slice(0, 12) : skills.missingIndustrySkills.slice(0, 12),
    suggestions: buildSuggestions(parsability, essentials, sections, keywordReport, content, impact),
    aiAnalysis,
    scoreLabel: label,
    scoreBand: band,
    scoreExplanation: scoreExplanation(hasJd),
    parseRate: parsability.report.parseRate,
    breakdown,
    topStrengths: report.topStrengths,
    criticalIssues: report.criticalIssues,
    parsingIssues: parsability.report.issues.slice(0, 8),
    improvementActions: report.improvementActions,
    essentialsChecks: essentials.checks,
    sectionFindings: sections.findings,
    impact: impact.report,
    keywordIntelligence,
    compatibility,
  }

  if (useCache) setCachedScore(cacheKey, score)
  return score
}

export function matchJobDescription(resume: ResumeData, jobDescription: string, options: { useCache?: boolean; version?: number } = {}): JobMatch {
  const rawText = resume.rawText ?? ""
  const useCache = options.useCache !== false
  const version = options.version ?? ANALYSIS_VERSION
  const cacheKey = makeScoreCacheKey(resume, jobDescription, version)

  if (useCache) {
    const cached = getCachedMatch(cacheKey)
    if (cached) return cached
  }

  const entities = extractEntityMatch(resume, rawText, jobDescription)
  const match = buildMatch(entities, rawText, jobDescription)
  if (useCache) setCachedMatch(cacheKey, match)
  return match
}

function buildSuggestions(
  parsability: { report: { parseRate: number; issues: string[] } },
  essentials: { checks: { status: string; label: string; severity: string; recommendation: string }[] },
  sections: { findings: { missing: string[]; incomplete: string[] } },
  keywordReport: { missing: { keyword: string }[]; coverage: number },
  content: { issues: string[]; score: number },
  impact: { report: { metricCount: number } }
): string[] {
  const suggestions: string[] = []
  const severityWeight: Record<string, number> = { high: 0, medium: 1, low: 2 }
  const fails = essentials.checks
    .filter((c) => c.status === "fail")
    .sort((a, b) => (severityWeight[a.severity] ?? 1) - (severityWeight[b.severity] ?? 1))
  for (const f of fails.slice(0, 3)) {
    const rec = f.recommendation.trim().replace(/\.$/, "")
    suggestions.push(rec ? `${rec}.` : `Fix: ${f.label}.`)
  }
  if (parsability.report.parseRate < 70) suggestions.push("Improve machine-readability of the document (layout, fonts, and selectable text).")
  if (sections.findings.missing.length > 0) suggestions.push(`Add missing sections: ${sections.findings.missing.slice(0, 3).join(", ")}.`)
  if (keywordReport.missing.length > 0 && keywordReport.coverage < 70) {
    suggestions.push(`Add keywords like ${keywordReport.missing.slice(0, 4).map((k) => k.keyword).join(", ")}.`)
  }
  if (impact.report.metricCount < 3) suggestions.push("Quantify at least 3 achievements with metrics (e.g. '% increase', '$ saved', 'X faster').")
  if (content.score < 70 && content.issues.length > 0) suggestions.push(content.issues[0])
  if (parsability.report.issues.length > 0) suggestions.push(parsability.report.issues[0])
  if (suggestions.length < 3) suggestions.push("Keep tailoring each resume to the specific job description for the best results.")
  return [...new Set(suggestions)].slice(0, 6)
}
