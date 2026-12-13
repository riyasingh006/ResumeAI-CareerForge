export type InterviewCategory = "technical" | "coding" | "hr" | "behavioral" | "resume-based" | "mock-interview"

export type QuestionImportance = "most-important" | "frequently-asked" | "high-probability" | "intermediate" | "least-important"

export type InterviewFocus = "all" | "frequently-asked" | "most-important" | "topper" | "faang" | "company-specific" | "trending-2026" | "latest"

export type DifficultyLevel = "easy" | "medium" | "hard" | "mixed" | "faang"

export type ExperienceLevel = "fresher" | "0-1" | "1-3" | "3-5" | "5-10" | "10+"

export type CodingTopic =
  | "arrays" | "strings" | "linked-list" | "stack" | "queue" | "tree" | "bst"
  | "graph" | "dp" | "greedy" | "recursion" | "backtracking" | "binary-search"
  | "trie" | "heap" | "hashmap" | "sliding-window" | "two-pointer"
  | "bit-manipulation" | "math" | "sorting" | "searching" | "priority-queue"
  | "segment-tree" | "system-design" | "sql"

export type BehavioralTopic =
  | "leadership" | "conflict" | "teamwork" | "pressure" | "ownership"
  | "communication" | "decision-making" | "failure" | "success"
  | "adaptability" | "star-interview" | "situation-based"

export type CommunicationLanguage = "english" | "hindi" | "hinglish" | "professional-english"

export type ProgrammingLanguage =
  | "c" | "cpp" | "java" | "python" | "javascript" | "typescript" | "go" | "rust"
  | "kotlin" | "swift" | "php" | "ruby" | "csharp" | "sql" | "mongodb"
  | "react" | "angular" | "vue" | "nextjs" | "nodejs" | "express" | "spring-boot"
  | "django" | "flask" | "machine-learning" | "deep-learning" | "ai" | "data-science"
  | "cloud" | "aws" | "azure" | "gcp" | "devops" | "docker" | "kubernetes"
  | "linux" | "operating-systems" | "dbms" | "computer-networks" | "oop"
  | "system-design" | "cyber-security" | "blockchain" | "data-structures"
  | "algorithms" | "prompt-engineering" | "generative-ai" | "llm" | "rag"
  | "langchain" | "agentic-ai"

export interface AnswerStrategy {
  howInterviewerExpects: string
  whyStrong: string
  mistakesToAvoid: string[]
  confidenceTips: string[]
  bodyLanguageTips: string[]
  voiceToneTips: string[]
  eyeContactTips: string[]
  communicationTips: string[]
  followUpQuestions: string[]
}

export interface AIAnswer {
  type: "strong" | "best" | "topper" | "professional" | "beginner"
  content: string
}

export interface CodingSolution {
  bruteForce: { approach: string; code: string; timeComplexity: string; spaceComplexity: string }
  optimized: { approach: string; code: string; timeComplexity: string; spaceComplexity: string }
  bestInterviewApproach: string
  commonMistakes: string[]
}

export interface ProjectQuestionDetail {
  explainArchitecture: string
  challenges: string[]
  optimization: string
  deployment: string
  scalability: string
  security: string
  futureImprovements: string[]
}

export interface InterviewQuestion {
  id: string
  category: InterviewCategory
  question: string
  difficulty: DifficultyLevel
  importance: QuestionImportance
  answers: AIAnswer[]
  strategy: AnswerStrategy
  tips: string[]
  codingSolution?: CodingSolution
  projectDetail?: ProjectQuestionDetail
  company?: string
  technology?: string
  topic?: string
  phase?: string
  isBookmarked?: boolean
  isCompleted?: boolean
}

export interface AnswerEvaluation {
  score: number
  strengths: string[]
  weaknesses: string[]
  missingConcepts: string[]
  improvedAnswer: string
  interviewTip: string
}

export interface QuestionAttempt {
  questionId: string
  sessionId: string
  resumeId?: string
  questionText: string
  category: InterviewCategory
  difficulty: DifficultyLevel
  importance: QuestionImportance
  answer: string
  timeSpent: number
  score: number | null
  evaluatedAt: string | null
}

export interface PerformanceScore {
  estimatedInterviewScore: number
  difficultyScore: number
  confidenceScore: number
  technicalReadiness: number
  hiringProbability: number
}

export interface AITip {
  title: string
  content: string
  icon: string
}

export interface MockInterviewPhase {
  name: string
  description: string
  duration: string
}

export interface ParsedResumeData {
  skills: string[]
  projects: { name: string; technologies: string[]; description: string }[]
  education: string[]
  experience: string[]
  internships: string[]
  technologies: string[]
}

export const MOCK_INTERVIEW_PHASES: MockInterviewPhase[] = [
  { name: "Introduction", description: "Brief self-introduction and background", duration: "2 min" },
  { name: "Technical", description: "Technical questions on your stack", duration: "10 min" },
  { name: "Coding", description: "Solve coding problems", duration: "15 min" },
  { name: "HR", description: "HR and behavioral questions", duration: "5 min" },
  { name: "Behavioral", description: "Behavioral and situational questions", duration: "5 min" },
  { name: "Project", description: "Deep dive into your projects", duration: "8 min" },
  { name: "Resume", description: "Resume-based questions", duration: "5 min" },
  { name: "Feedback", description: "Performance review and suggestions", duration: "5 min" },
]
