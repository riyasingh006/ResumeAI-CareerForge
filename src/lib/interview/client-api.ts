"use client"

import type { InterviewQuestion, InterviewCategory, DifficultyLevel, QuestionImportance } from "@/types/interview"
import type { ResumeData } from "@/types"

export interface ResumeContextPayload {
  id: string
  fileName: string
  candidateName?: string
  headline?: string
  skills: string[]
  technologies: string[]
  education: string[]
  experience: { position: string; company: string; duration: string; highlights: string[] }[]
  projects: { name: string; description: string; technologies: string[]; highlights: string[] }[]
  certifications: string[]
  achievements: string[]
  leadership?: string[]
}

export function buildResumeContext(resume: ResumeData): ResumeContextPayload {
  const formatDuration = (e: { startDate?: string; endDate?: string; current?: boolean }): string => {
    const start = e.startDate || ""
    const end = e.current ? "Present" : e.endDate || ""
    if (!start && !end) return ""
    return [start, end].filter(Boolean).join(" – ")
  }

  const education = resume.education.slice(0, 6).map((e) =>
    [e.degree, e.field, e.institution].filter(Boolean).join(" — ")
  ).filter(Boolean)

  const experience = [...resume.experience, ...(resume.internships ?? [])]
    .slice(0, 8)
    .map((e) => ({
      position: e.position || "",
      company: e.company || "",
      duration: formatDuration(e),
      highlights: [
        ...(e.description ? [String(e.description).slice(0, 300)] : []),
        ...(e.highlights ?? []).slice(0, 5).map((h) => String(h)),
      ].slice(0, 6),
    }))

  return {
    id: resume.id,
    fileName: resume.fileName,
    candidateName: resume.personalInfo?.name || undefined,
    headline:
      (resume.personalInfo?.summary && resume.personalInfo.summary.slice(0, 500)) ||
      (resume.objective && resume.objective.slice(0, 500)) ||
      undefined,
    skills: resume.skills.flatMap((s) => s.skills.map((sk) => sk.name)).slice(0, 40),
    technologies: Array.from(
      new Set([
        ...resume.projects.flatMap((p) => p.technologies.map(String)),
        ...resume.skills.flatMap((s) => s.skills.map((sk) => sk.name)),
      ])
    ).slice(0, 30),
    education,
    experience,
    projects: resume.projects.slice(0, 8).map((p) => ({
      name: p.name || "",
      description: (p.description || "").slice(0, 500),
      technologies: p.technologies.slice(0, 12).map(String),
      highlights: (p.highlights ?? []).slice(0, 5).map((h) => String(h)),
    })),
    certifications: resume.certifications.slice(0, 10).map((c) =>
      [c.name, c.issuer].filter(Boolean).join(" — ")
    ),
    achievements: (resume.achievements ?? []).slice(0, 10).map(String),
    leadership: (resume.leadership ?? []).slice(0, 5).map(String),
  }
}

export interface GenerateParams {
  category: InterviewCategory
  count: number
  difficulty: DifficultyLevel
  language?: string
  topic?: string
  behavioralTopic?: string
  company?: string
  experienceLevel?: string
  focus?: string
  communicationLanguage?: string
  resumeContext?: ResumeContextPayload | null
}

export interface GenerateResponse {
  questions: InterviewQuestion[]
  requestedCount: number
  count: number
  engine: string
  warnings?: string[]
}

export class InterviewApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = "InterviewApiError"
    this.status = status
  }
}

async function readError(response: Response): Promise<string> {
  const payload = await response.json().catch(() => null)
  if (payload && typeof (payload as { error?: unknown }).error === "string") {
    return (payload as { error: string }).error
  }
  return `Request failed with status ${response.status}.`
}

export async function generateInterviewQuestions(params: GenerateParams): Promise<GenerateResponse> {
  const response = await fetch("/api/interview/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  })

  if (!response.ok) {
    throw new InterviewApiError(response.status, await readError(response))
  }

  const payload = await response.json().catch(() => null)
  const data = payload?.data
  if (!payload?.success || !Array.isArray(data?.questions)) {
    throw new InterviewApiError(502, "The AI returned an unexpected response. Please try again.")
  }

  return {
    questions: data.questions as InterviewQuestion[],
    requestedCount: typeof data.requestedCount === "number" ? data.requestedCount : params.count,
    count: typeof data.count === "number" ? data.count : data.questions.length,
    engine: typeof data.engine === "string" ? data.engine : "gemini",
    warnings: Array.isArray(data.warnings) ? (data.warnings as string[]) : undefined,
  }
}

export interface EvaluationRequestItem {
  questionId: string
  question: string
  category: InterviewCategory
  difficulty: DifficultyLevel
  importance?: QuestionImportance
  expectedPoints?: string[]
  resumeGrounded?: boolean
  answer: string
}

export interface AnswerEvaluationResult {
  questionId: string
  score: number
  strengths: string[]
  weaknesses: string[]
  missingConcepts: string[]
  improvedAnswer: string
  interviewTip: string
}

export async function evaluateAnswers(
  items: EvaluationRequestItem[]
): Promise<AnswerEvaluationResult[]> {
  const response = await fetch("/api/interview/evaluate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  })

  if (!response.ok) {
    throw new InterviewApiError(response.status, await readError(response))
  }

  const payload = await response.json().catch(() => null)
  const results = payload?.data?.results
  if (!payload?.success || !Array.isArray(results)) {
    throw new InterviewApiError(502, "The AI returned an unexpected evaluation response. Please try again.")
  }

  return results as AnswerEvaluationResult[]
}
