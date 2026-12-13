export interface ResumeData {
  id: string
  fileName: string
  fileUrl?: string
  rawText: string
  personalInfo: PersonalInfo
  education: Education[]
  experience: Experience[]
  skills: SkillCategory[]
  projects: Project[]
  certifications: Certification[]
  achievements: string[]
  languages: string[]
  publications: string[]
  createdAt: string
  updatedAt: string
  objective?: string
  internships?: Experience[]
  volunteer?: string[]
  leadership?: string[]
  awards?: string[]
  inferredSkills?: string[]
}

export interface PersonalInfo {
  name: string
  email: string
  phone: string
  linkedin: string
  github: string
  portfolio: string
  location: string
  summary: string
}

export interface Education {
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
  gpa: string
  highlights: string[]
}

export interface Experience {
  company: string
  position: string
  location: string
  startDate: string
  endDate: string
  current: boolean
  description: string
  highlights: string[]
}

export interface SkillCategory {
  category: string
  skills: SkillItem[]
}

export interface SkillItem {
  name: string
  level: "beginner" | "intermediate" | "advanced" | "expert"
  yearsOfExperience?: number
}

export interface Project {
  name: string
  description: string
  technologies: string[]
  url?: string
  github?: string
  highlights: string[]
}

export interface Certification {
  name: string
  issuer: string
  date: string
  url?: string
  expiryDate?: string
}

export interface ATSScore {
  overall: number
  categories: ScoreCategory[]
  missingKeywords: string[]
  missingSkills: string[]
  suggestions: string[]
  aiAnalysis: AIAnalysis
  scoreLabel?: string
  scoreBand?: string
  scoreExplanation?: string
  parseRate?: number
  breakdown?: ScoreBreakdown
  topStrengths?: string[]
  criticalIssues?: string[]
  parsingIssues?: string[]
  improvementActions?: string[]
  essentialsChecks?: EssentialCheck[]
  sectionFindings?: ResumeSectionFindings
  impact?: ImpactReport
  keywordIntelligence?: KeywordMatchInfo[]
  geminiEvidence?: GeminiEvidence
  compatibility?: CompatibilityScore
}

export interface CompatibilityPenalty {
  key: string
  label: string
  points: number
  detail: string
}

export interface CompatibilityDimension {
  key: string
  label: string
  score: number
  status: "evaluated" | "not-applicable"
  weight: number
  weightBasis: string
  explanation: string
}

export interface CompatibilityScore {
  overallScore: number
  engine: string
  breakdown: CompatibilityDimension[]
  matchedKeywords: string[]
  missingKeywords: string[]
  matchedSkills: string[]
  missingSkills: string[]
  keywordCoverage?: number
  penalties: CompatibilityPenalty[]
  warnings: string[]
  recommendations: string[]
}

export interface ScoreCategory {
  name: string
  score: number
  weight: number
  feedback: string
}

export interface AIAnalysis {
  professionalSummary: string
  strengths: string[]
  weaknesses: string[]
  grammarSuggestions: string[]
  formattingSuggestions: string[]
  achievementSuggestions: string[]
  projectSuggestions: string[]
  certificationSuggestions: string[]
  internshipSuggestions: string[]
  salaryEstimate: string
  interviewReadinessScore: number
  hiringProbability: number
  resumeRanking: string
  recruiterImpression: string
  resumeQuality: number
}

export interface JobMatch {
  matchPercentage: number
  missingKeywords: string[]
  missingSkills: string[]
  keywordDensity: KeywordDensity[]
  suggestions: string[]
  improvementPlan: string[]
  atsCompatibility: number
  interviewProbability: number
  jobTitle?: string
  jobTitleMatch?: number
  hardSkillMatch?: number
  softSkillMatch?: number
  keywordMatch?: number
  experienceMatch?: number
  responsibilityMatch?: number
  educationMatch?: number
  certificationMatch?: number
  criticalRequirementMatch?: number
  requiredSkillMatch?: number
  preferredSkillMatch?: number
  overallMatch?: number
  matchedSkills?: string[]
  missingRequirements?: string[]
  partialMatches?: { skill: string; evidence?: string }[]
  matchedResponsibilities?: string[]
  missingResponsibilities?: string[]
  seniorityFit?: number
}

export interface KeywordDensity {
  keyword: string
  count: number
  importance: "high" | "medium" | "low"
}

export interface ScoreBreakdown {
  parseability: number
  atsEssentials: number
  sectionCompleteness: number
  keywordMatch: number
  jobAlignment: number
  experienceRelevance: number
  impact: number
  contentQuality: number
  recruiterReadiness: number
  seniorityFit: number
  finalScore: number
}

export interface EssentialCheck {
  id: string
  label: string
  status: "pass" | "warning" | "fail"
  severity: "low" | "medium" | "high"
  explanation: string
  recommendation: string
}

export interface GeminiEvidence {
  skill_match: string[]
  semantic_matches: { keyword: string; evidence: string }[]
  missing_requirements: string[]
  content_issues: string[]
  generatedBy: string
}

export interface KeywordMatchInfo {
  keyword: string
  matchType: "exact" | "semantic" | "missing"
  importance: "high" | "medium" | "low"
  evidence?: string
  source: "job" | "industry"
}

export interface ResumeSectionFindings {
  present: string[]
  missing: string[]
  duplicates: string[]
  poorlyNamed: string[]
  incomplete: string[]
  orderingIssues: string[]
}

export interface ImpactReport {
  impactScore: number
  metricCount: number
  metricTypes: string[]
  achievements: string[]
  highlights: string[]
}

export interface ParsabilityReport {
  parseRate: number
  textExtractable: boolean
  imageOnly: boolean
  contactReadable: boolean
  headingsRecognizable: boolean
  datesRecognizable: boolean
  experienceDetected: boolean
  educationDetected: boolean
  skillsDetected: boolean
  urlsReadable: boolean
  readingOrderLogical: boolean
  issues: string[]
  checklist: { label: string; passed: boolean }[]
}

export interface CoverLetter {
  id: string
  type: CoverLetterType
  content: string
  jobTitle: string
  company: string
  createdAt: string
}

export type CoverLetterType =
  | "professional"
  | "internship"
  | "sde"
  | "ai-engineer"
  | "data-scientist"

export interface InterviewQuestion {
  id: string
  category: "technical" | "hr" | "behavioral" | "coding" | "resume-based"
  question: string
  answer: string
  difficulty: "easy" | "medium" | "hard"
  tips: string[]
}

export interface SkillGap {
  missingSkills: string[]
  roadmap: RoadmapItem[]
  courses: Course[]
  certifications: CertificationSuggestion[]
  projects: ProjectSuggestion[]
  youtubeResources: YouTubeResource[]
  githubRepos: GitHubRepo[]
  leetcodeProblems: LeetCodeProblem[]
}

export interface RoadmapItem {
  skill: string
  level: string
  duration: string
  steps: string[]
}

export interface Course {
  title: string
  platform: string
  url: string
  rating: number
  duration: string
}

export interface CertificationSuggestion {
  name: string
  issuer: string
  url: string
  difficulty: string
}

export interface ProjectSuggestion {
  title: string
  description: string
  technologies: string[]
  difficulty: string
}

export interface YouTubeResource {
  title: string
  channel: string
  url: string
  duration: string
}

export interface GitHubRepo {
  name: string
  url: string
  stars: number
  description: string
}

export interface LeetCodeProblem {
  title: string
  difficulty: string
  url: string
  topic: string
}

export interface SkillEntry {
  name: string
  proficiency: "beginner" | "intermediate" | "advanced" | "expert"
}

export interface RadarDataPoint {
  category: string
  value: number
  fullMark: number
}

export interface ResumeHistory {
  date: string
  score: number
  fileName: string
}

export interface DashboardStats {
  totalResumes: number
  averageATS: number
  interviewReadiness: number
  profileCompletion: number
  recentAnalyses: ResumeHistory[]
  topSkills: { name: string; count: number }[]
}

export interface Notification {
  id: string
  type: "email" | "interview" | "profile" | "score"
  title: string
  message: string
  read: boolean
  createdAt: string
}

export interface UserSettings {
  theme: "light" | "dark" | "system"
  language: string
  emailNotifications: boolean
  atsScoreAlerts: boolean
  weeklyDigest: boolean
  profileVisibility: "public" | "private"
  resumeSharing: boolean
  apiKeys: {
    openai?: string
    gemini?: string
  }
}

export interface RecruiterFilters {
  minATSScore: number
  maxATSScore: number
  experience: string
  skills: string[]
  location: string
  education: string
  resumeRating: string
}

export type RecommendationPriority = "high" | "medium" | "low"
export type RecommendationStatus = "pending" | "completed" | "dismissed"

export interface Recommendation {
  id: string
  title: string
  description: string
  priority: RecommendationPriority
  category: "keywords" | "skills" | "formatting" | "content" | "certifications" | "experience" | "education" | "projects" | "profile" | "general"
  actionLabel: string
  actionPath: string
  icon: string
  estimatedATSGain: number
  status: RecommendationStatus
  createdAt: string
}

export type SectionType = "summary" | "experience" | "education" | "skills" | "projects" | "certifications" | "achievements" | "languages" | "publications" | "custom"

export interface ResumeSettings {
  templateId: string
  fontFamily: string
  fontSize: number
  lineHeight: number
  letterSpacing: number
  headingWeight: number
  bodyWeight: number
  sectionSpacing: number
  paragraphSpacing: number
  primaryColor: string
  headerStyle: string
  sectionStyle: string
  skillStyle: string
  experienceLayout: string
  educationLayout: string
  projectLayout: string
  certificationLayout: string
  layout: string
  photoURL: string
  photoStyle: string
}

export interface CustomSectionData {
  id: string
  title: string
  items: string[]
  order: number
  visible: boolean
}

export interface SectionOrderItem {
  id: string
  type: SectionType | string
  title: string
  visible: boolean
}
