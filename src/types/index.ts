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
}

export interface KeywordDensity {
  keyword: string
  count: number
  importance: "high" | "medium" | "low"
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
  profileVisibility: "public" | "private"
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
