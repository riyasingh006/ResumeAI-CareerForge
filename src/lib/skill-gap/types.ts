export type ProficiencyLevel = "beginner" | "intermediate" | "advanced" | "expert"

export const PROFICIENCY_ORDER: ProficiencyLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]

export function levelIndex(level: ProficiencyLevel): number {
  return PROFICIENCY_ORDER.indexOf(level)
}

export type SkillSource = "resume" | "manual"
export type SkillEvidence = "verified" | "estimated"

export interface InputSkill {
  name: string
  level?: ProficiencyLevel
  source?: SkillSource
  evidence?: SkillEvidence
}

export interface CurrentSkill {
  name: string
  rawName: string
  level: ProficiencyLevel
  source: SkillSource
  evidence: SkillEvidence
}

export type SkillImportance = "core" | "important" | "optional"

export interface TargetSkillRequirement {
  skill: string
  category: string
  importance: SkillImportance
  targetLevel: ProficiencyLevel
  difficultyWeight: number
  prerequisites: string[]
}

export type GapSeverity = "critical" | "high" | "medium" | "optional"
export type PrerequisiteStatus = "satisfied" | "partial" | "missing"

export interface MissingSkill {
  skill: string
  category: string
  importance: SkillImportance
  severity: GapSeverity
  reason: string
  currentLevel: ProficiencyLevel | null
  targetLevel: ProficiencyLevel
  gapSize: number
  prerequisiteStatus: PrerequisiteStatus
  missingPrerequisites: string[]
  priorityScore: number
}

export interface StepProject {
  title: string
  description: string
  technologies: string[]
  difficulty: "beginner" | "intermediate" | "advanced"
}

export interface StepResource {
  title: string
  url: string
  type: "course" | "documentation" | "video" | "repository" | "practice"
  channel?: string
  stars?: number
}

export interface RoadmapStep {
  id: string
  skill: string
  priority: number
  level: ProficiencyLevel
  duration: string
  estimatedHours: number
  prerequisites: string[]
  prerequisiteStatus: PrerequisiteStatus
  steps: string[]
  objectives: string[]
  topics: string[]
  practicalTasks: string[]
  project?: StepProject
  resources: StepResource[]
  severity: GapSeverity
}

export interface ReadinessBreakdown {
  coreCoverage: number
  importantCoverage: number
  optionalCoverage: number
  averageDepth: number
}

export interface ReadinessScore {
  score: number
  band: "entry" | "developing" | "proficient" | "strong" | "ready"
  breakdown: ReadinessBreakdown
  explanation: string
}

export interface AnalyzeRequestBody {
  skills: InputSkill[]
  targetRole: string
  weeklyHours?: number
}

export interface SkillGapAnalysis {
  targetRole: string
  roleSummary: string
  weeklyHours: number
  totalWeeks: number
  currentSkills: CurrentSkill[]
  targetSkills: TargetSkillRequirement[]
  missingSkills: MissingSkill[]
  readinessScore: ReadinessScore
  roadmap: RoadmapStep[]
  courses: {
    title: string
    platform: string
    url: string
    rating: number
    duration: string
  }[]
  certifications: {
    name: string
    issuer: string
    url: string
    difficulty: string
  }[]
  projects: {
    title: string
    description: string
    technologies: string[]
    difficulty: string
  }[]
  youtubeResources: {
    title: string
    channel: string
    url: string
    duration: string
  }[]
  githubRepos: {
    name: string
    url: string
    stars: number
    description: string
  }[]
  leetcodeProblems: {
    title: string
    difficulty: string
    url: string
    topic: string
  }[]
}
