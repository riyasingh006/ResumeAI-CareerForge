import type { ResumeData } from "@/types"

export interface SectionReport {
  present: string[]
  missing: string[]
  headings: { name: string; original: string; line: number }[]
  headingIssues: string[]
  layoutIssues: string[]
}

export interface KeywordInfo {
  keyword: string
  count: number
  importance: "high" | "medium" | "low"
  inResume: boolean
  source: "job" | "industry" | "taxonomy"
  matchType?: "exact" | "semantic" | "missing"
  evidence?: string
}

export interface KeywordReport {
  present: KeywordInfo[]
  missing: KeywordInfo[]
  semantic: KeywordInfo[]
  duplicates: { keyword: string; count: number }[]
  strongKeywords: string[]
  weakKeywords: string[]
  coverage: number
  stuffing: boolean
}

export interface GrammarIssue {
  type: "grammar" | "spelling" | "punctuation" | "style" | "clarity" | "repetition" | "passive" | "weak-verb"
  severity: "low" | "medium" | "high"
  original: string
  suggestion?: string
  explanation: string
}

export interface GrammarReport {
  issues: GrammarIssue[]
  passiveVoiceCount: number
  weakVerbCount: number
  longSentenceCount: number
  repetitionCount: number
  avgSentenceLength: number
  spellingIssues: string[]
}

export interface FormatReport {
  estimatedPages: number
  wordCount: number
  lineCount: number
  bulletStyle: "consistent" | "mixed" | "none"
  bulletCount: number
  hasColumns: boolean
  hasTables: boolean
  hasIcons: boolean
  hasImages: boolean
  headingStyleConsistent: boolean
  singleColumn: boolean
  issues: string[]
  checklist: { label: string; passed: boolean }[]
}

export interface ExperienceAnalysis {
  entries: number
  hasMetrics: boolean
  metricsCount: number
  bulletCount: number
  actionVerbRatio: number
  starScore: number
  technicalDepth: number
  leadership: boolean
  yearsOfExperience: number
  highlights: string[]
}

export interface ProjectAnalysis {
  count: number
  withDescription: number
  withTechStack: number
  withLinks: number
  complexity: number
  businessImpact: number
  coverage: string[]
  highlights: string[]
}

export interface SkillAnalysis {
  detected: string[]
  grouped: Record<string, string[]>
  categories: string[]
  total: number
  unique: number
  levels: number
  breadth: number
  missingIndustrySkills: string[]
  highlights: string[]
}

export interface ResumeUnderstanding {
  careerLevel: string
  candidateDomain: string
  yearsOfExperience: number
  technicalStack: string[]
  leadership: boolean
  hasInternships: boolean
  strengths: string[]
  weaknesses: string[]
  topSkills: string[]
  interviewReadiness: number
}

export interface CategoryInput {
  key: string
  name: string
  weight: number
  score: number
  feedback: string
  details?: Record<string, unknown>
}

export interface MatchScoreInput {
  skillMatch: number
  keywordSim: number
  domainFit: number
  experienceFit: number
  educationFit: number
  softSkillFit: number
  actionVerbFit: number
}

export interface AnalysisInput {
  resume: ResumeData
  rawText: string
  section: SectionReport
  keywordReport: KeywordReport
  grammar: GrammarReport
  format: FormatReport
  understanding: ResumeUnderstanding
  experience: ExperienceAnalysis
  projects: ProjectAnalysis
  skills: SkillAnalysis
  jobDescription?: string
}
