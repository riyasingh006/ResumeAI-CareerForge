import type {
  InterviewQuestion,
  InterviewCategory,
  DifficultyLevel,
  QuestionImportance,
  AIAnswer,
  AnswerStrategy,
  CodingSolution,
} from "@/types/interview"

export const MIN_QUESTION_COUNT = 1
export const MAX_QUESTION_COUNT = 200
export const GENERATION_CHUNK_SIZE = 8
export const MAX_TOPUP_ROUNDS = 3
export const MAX_RESUME_CONTEXT_CHARS = 24_000

const VALID_CATEGORIES: InterviewCategory[] = [
  "technical", "coding", "hr", "behavioral", "resume-based", "mock-interview",
]

const VALID_DIFFICULTIES: DifficultyLevel[] = ["easy", "medium", "hard", "mixed", "faang"]

const VALID_IMPORTANCE: QuestionImportance[] = [
  "most-important", "frequently-asked", "high-probability", "intermediate", "least-important",
]

const VALID_FOCUS = [
  "all", "frequently-asked", "most-important", "topper", "faang",
  "company-specific", "trending-2026", "latest",
]

const VALID_COMMUNICATION_LANGUAGES = ["english", "hindi", "hinglish", "professional-english"]

export interface ResumeContextProject {
  name: string
  description: string
  technologies: string[]
  highlights: string[]
}

export interface ResumeContextExperience {
  position: string
  company: string
  duration: string
  highlights: string[]
}

export interface ResumeContext {
  id: string
  fileName: string
  candidateName?: string
  headline?: string
  skills: string[]
  technologies: string[]
  education: string[]
  experience: ResumeContextExperience[]
  projects: ResumeContextProject[]
  certifications: string[]
  achievements: string[]
  leadership?: string[]
}

export interface GenerateRequestBody {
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
  resumeContext?: ResumeContext | null
}

export interface EvaluationItem {
  questionId: string
  question: string
  category: InterviewCategory
  difficulty: DifficultyLevel
  importance?: QuestionImportance
  expectedPoints?: string[]
  resumeGrounded?: boolean
  answer: string
}

export interface EvaluationResult {
  questionId: string
  score: number
  strengths: string[]
  weaknesses: string[]
  missingConcepts: string[]
  improvedAnswer: string
  interviewTip: string
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback
}

function asStringArray(value: unknown, max: number): string[] {
  if (!Array.isArray(value)) return []
  return value
    .map((v) => asString(v))
    .filter(Boolean)
    .slice(0, max)
}

export function sanitizeResumeContext(raw: unknown): ResumeContext | null {
  if (!raw || typeof raw !== "object") return null
  const input = raw as Record<string, unknown>
  const id = asString(input.id)
  const fileName = asString(input.fileName)
  if (!id || !fileName) return null

  const experienceRaw = Array.isArray(input.experience) ? input.experience : []
  const projectsRaw = Array.isArray(input.projects) ? input.projects : []

  const context: ResumeContext = {
    id,
    fileName,
    candidateName: asString(input.candidateName).slice(0, 120) || undefined,
    headline: asString(input.headline).slice(0, 600) || undefined,
    skills: asStringArray(input.skills, 40),
    technologies: asStringArray(input.technologies, 30),
    education: asStringArray(input.education, 6),
    experience: experienceRaw.slice(0, 8).map((e) => {
      const exp = (e ?? {}) as Record<string, unknown>
      return {
        position: asString(exp.position).slice(0, 160),
        company: asString(exp.company).slice(0, 160),
        duration: asString(exp.duration).slice(0, 80),
        highlights: asStringArray(exp.highlights, 6).map((h) => h.slice(0, 300)),
      }
    }),
    projects: projectsRaw.slice(0, 8).map((p) => {
      const proj = (p ?? {}) as Record<string, unknown>
      return {
        name: asString(proj.name).slice(0, 160),
        description: asString(proj.description).slice(0, 500),
        technologies: asStringArray(proj.technologies, 12),
        highlights: asStringArray(proj.highlights, 5).map((h) => h.slice(0, 300)),
      }
    }),
    certifications: asStringArray(input.certifications, 10).map((c) => c.slice(0, 200)),
    achievements: asStringArray(input.achievements, 10).map((a) => a.slice(0, 300)),
    leadership: asStringArray(input.leadership, 5).map((l) => l.slice(0, 300)),
  }

  return context
}

export function hasSubstantiveResumeContext(context: ResumeContext | null | undefined): boolean {
  if (!context) return false
  return (
    context.skills.length > 0 ||
    context.technologies.length > 0 ||
    context.experience.length > 0 ||
    context.projects.length > 0 ||
    context.education.length > 0 ||
    context.certifications.length > 0 ||
    context.achievements.length > 0
  )
}

export function validateGenerateBody(body: unknown): { ok: true; value: GenerateRequestBody } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "A JSON request body is required." }
  }
  const input = body as Record<string, unknown>

  const category = asString(input.category) as InterviewCategory
  if (!VALID_CATEGORIES.includes(category)) {
    return { ok: false, error: `Invalid category. Valid categories: ${VALID_CATEGORIES.join(", ")}.` }
  }

  const rawCount = typeof input.count === "number" ? input.count : Number.parseInt(asString(input.count), 10)
  if (!Number.isFinite(rawCount)) {
    return { ok: false, error: "count must be a number." }
  }
  const count = Math.min(Math.max(Math.floor(rawCount), MIN_QUESTION_COUNT), MAX_QUESTION_COUNT)

  const difficultyInput = asString(input.difficulty) as DifficultyLevel
  const difficulty: DifficultyLevel = VALID_DIFFICULTIES.includes(difficultyInput) ? difficultyInput : "mixed"

  const focusInput = asString(input.focus)
  const focus = VALID_FOCUS.includes(focusInput) ? focusInput : "all"

  const commLangInput = asString(input.communicationLanguage)
  const communicationLanguage = VALID_COMMUNICATION_LANGUAGES.includes(commLangInput) ? commLangInput : "english"

  const resumeContext = sanitizeResumeContext(input.resumeContext)

  if (category === "resume-based" && !hasSubstantiveResumeContext(resumeContext)) {
    return { ok: false, error: "Resume Based generation requires a selected resume with parseable content." }
  }

  return {
    ok: true,
    value: {
      category,
      count,
      difficulty,
      language: asString(input.language).slice(0, 80) || undefined,
      topic: asString(input.topic).slice(0, 80) || undefined,
      behavioralTopic: asString(input.behavioralTopic).slice(0, 80) || undefined,
      company: asString(input.company).slice(0, 120) || undefined,
      experienceLevel: asString(input.experienceLevel).slice(0, 40) || undefined,
      focus,
      communicationLanguage,
      resumeContext,
    },
  }
}

// ─── Question normalization & validation ────────────────────────────────────

function normalizeStrategy(raw: unknown): AnswerStrategy {
  const base: AnswerStrategy = {
    howInterviewerExpects:
      "The interviewer wants to see structured reasoning, honest self-awareness, and clear communication rather than a memorized perfect answer.",
    whyStrong:
      "A strong answer is specific, quantified where possible, and connects your experience to the role's actual requirements.",
    mistakesToAvoid: [
      "Giving a generic, rehearsed answer with no concrete examples",
      "Rambling without structure — set up the situation, action, and result clearly",
      "Claiming skills you cannot back up with specifics under follow-up questions",
    ],
    confidenceTips: [
      "Pause briefly to collect your thoughts before answering",
      "Structure your answer out loud: situation → action → result",
      "It is fine to say 'let me think about that for a second'",
    ],
    bodyLanguageTips: [
      "Sit upright and keep an open posture",
      "Use natural hand gestures when explaining",
    ],
    voiceToneTips: [
      "Speak at a measured pace and vary tone on key points",
      "Pause after important statements for emphasis",
    ],
    eyeContactTips: [
      "Maintain steady, natural eye contact",
      "Look at the camera in virtual interviews",
    ],
    communicationTips: [
      "Quantify results wherever you honestly can",
      "Keep answers focused — around two minutes for most questions",
    ],
    followUpQuestions: [],
  }

  if (!raw || typeof raw !== "object") return base
  const input = raw as Record<string, unknown>
  return {
    howInterviewerExpects: asString(input.howInterviewerExpects, base.howInterviewerExpects),
    whyStrong: asString(input.whyStrong, base.whyStrong),
    mistakesToAvoid: asStringArray(input.mistakesToAvoid, 6).length
      ? asStringArray(input.mistakesToAvoid, 6)
      : base.mistakesToAvoid,
    confidenceTips: asStringArray(input.confidenceTips, 5).length
      ? asStringArray(input.confidenceTips, 5)
      : base.confidenceTips,
    bodyLanguageTips: asStringArray(input.bodyLanguageTips, 4).length
      ? asStringArray(input.bodyLanguageTips, 4)
      : base.bodyLanguageTips,
    voiceToneTips: asStringArray(input.voiceToneTips, 4).length
      ? asStringArray(input.voiceToneTips, 4)
      : base.voiceToneTips,
    eyeContactTips: asStringArray(input.eyeContactTips, 4).length
      ? asStringArray(input.eyeContactTips, 4)
      : base.eyeContactTips,
    communicationTips: asStringArray(input.communicationTips, 5).length
      ? asStringArray(input.communicationTips, 5)
      : base.communicationTips,
    followUpQuestions: asStringArray(input.followUpQuestions, 4),
  }
}

const ANSWER_TYPES: AIAnswer["type"][] = ["strong", "best", "topper", "professional", "beginner"]

function normalizeAnswers(raw: unknown): AIAnswer[] {
  const answers: AIAnswer[] = []
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== "object") continue
      const a = item as Record<string, unknown>
      const type = asString(a.type) as AIAnswer["type"]
      const content = asString(a.content)
      if (content && ANSWER_TYPES.includes(type) && !answers.some((x) => x.type === type)) {
        answers.push({ type, content })
      }
    }
  }
  return answers
}

function normalizeCodingSolution(raw: unknown): CodingSolution | undefined {
  if (!raw || typeof raw !== "object") return undefined
  const input = raw as Record<string, unknown>
  const bruteForce = (input.bruteForce ?? {}) as Record<string, unknown>
  const optimized = (input.optimized ?? {}) as Record<string, unknown>
  const bfApproach = asString(bruteForce.approach)
  const optApproach = asString(optimized.approach)
  const bfCode = asString(bruteForce.code)
  const optCode = asString(optimized.code)
  if (!bfCode && !optCode) return undefined
  return {
    bruteForce: {
      approach: bfApproach || "Straightforward implementation without optimization.",
      code: bfCode,
      timeComplexity: asString(bruteForce.timeComplexity, "—"),
      spaceComplexity: asString(bruteForce.spaceComplexity, "—"),
    },
    optimized: {
      approach: optApproach || bfApproach || "Optimized implementation.",
      code: optCode || bfCode,
      timeComplexity: asString(optimized.timeComplexity, "—"),
      spaceComplexity: asString(optimized.spaceComplexity, "—"),
    },
    bestInterviewApproach: asString(
      input.bestInterviewApproach,
      "Clarify the problem, state a brute force baseline, then explain and implement the optimized approach while talking through trade-offs."
    ),
    commonMistakes: asStringArray(input.commonMistakes, 6).length
      ? asStringArray(input.commonMistakes, 6)
      : ["Not handling edge cases such as empty or single-element input", "Skipping the complexity discussion"],
  }
}

export type NormalizedQuestion = Omit<InterviewQuestion, "isBookmarked" | "isCompleted">

export function normalizeQuestion(raw: unknown, category: InterviewCategory): NormalizedQuestion | null {
  if (!raw || typeof raw !== "object") return null
  const input = raw as Record<string, unknown>
  const question = asString(input.question)
  if (question.length < 8 || question.length > 600) return null

  const qCategory = asString(input.category) as InterviewCategory
  const resolvedCategory = VALID_CATEGORIES.includes(qCategory) && qCategory !== "mock-interview"
    ? qCategory
    : category === "mock-interview"
      ? category
      : category

  let difficulty = asString(input.difficulty) as DifficultyLevel
  if (!["easy", "medium", "hard"].includes(difficulty)) difficulty = "medium"

  let importance = asString(input.importance) as QuestionImportance
  if (!VALID_IMPORTANCE.includes(importance)) importance = "intermediate"

  const answers = normalizeAnswers(input.answers)
  if (answers.length === 0) return null

  const codingSolution =
    resolvedCategory === "coding" || resolvedCategory === "mock-interview"
      ? normalizeCodingSolution(input.codingSolution)
      : undefined

  return {
    id: asString(input.id) || "",
    category: resolvedCategory,
    question,
    difficulty,
    importance,
    answers,
    strategy: normalizeStrategy(input.strategy),
    tips: asStringArray(input.tips, 5),
    codingSolution,
    company: asString(input.company).slice(0, 120) || undefined,
    technology: asString(input.technology).slice(0, 80) || undefined,
    topic: asString(input.topic).slice(0, 80) || undefined,
    phase: asString(input.phase).slice(0, 60) || undefined,
  }
}

// ─── Duplicate detection ────────────────────────────────────────────────────

export function normalizeForComparison(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim()
}

export function isNearDuplicate(a: string, b: string): boolean {
  const na = normalizeForComparison(a)
  const nb = normalizeForComparison(b)
  if (!na || !nb) return false
  if (na === nb) return true
  if (na.includes(nb) || nb.includes(na)) return true
  const wordsB = nb.split(" ")
  if (wordsB.length === 0) return false
  const wordsA = new Set(na.split(" "))
  const overlap = wordsB.filter((w) => wordsA.has(w)).length
  return overlap / wordsB.length > 0.82
}

export function removeDuplicates(questions: NormalizedQuestion[]): NormalizedQuestion[] {
  const result: NormalizedQuestion[] = []
  for (const q of questions) {
    if (!result.some((r) => isNearDuplicate(r.question, q.question))) {
      result.push(q)
    }
  }
  return result
}

// ─── Focus / difficulty conformance ─────────────────────────────────────────

export function questionSatisfiesFocus(
  q: NormalizedQuestion,
  focus: string,
  company?: string
): boolean {
  switch (focus) {
    case "most-important":
      return q.importance === "most-important" || q.importance === "frequently-asked"
    case "frequently-asked":
      return (
        q.importance === "most-important" ||
        q.importance === "frequently-asked" ||
        q.importance === "high-probability"
      )
    case "topper":
      return (
        q.importance === "most-important" ||
        q.importance === "frequently-asked" ||
        q.importance === "high-probability"
      )
    case "faang":
      return q.difficulty === "hard" || q.difficulty === "medium"
    case "company-specific":
      return Boolean(company)
    case "trending-2026":
    case "latest":
      return true
    default:
      return true
  }
}

export function questionMatchesDifficulty(
  q: NormalizedQuestion,
  difficulty: DifficultyLevel
): boolean {
  if (difficulty === "mixed") return true
  if (difficulty === "faang") return q.difficulty === "hard" || q.difficulty === "medium"
  return q.difficulty === difficulty
}

export function validateEvaluationItems(body: unknown): { ok: true; items: EvaluationItem[] } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "A JSON request body is required." }
  }
  const raw = (body as { items?: unknown }).items
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "items array with at least one entry is required." }
  }
  if (raw.length > 8) {
    return { ok: false, error: "A maximum of 8 answers can be evaluated per request." }
  }
  const items: EvaluationItem[] = []
  for (const item of raw) {
    if (!item || typeof item !== "object") continue
    const input = item as Record<string, unknown>
    const questionId = asString(input.questionId)
    const question = asString(input.question)
    const answer = asString(input.answer)
    const category = asString(input.category) as InterviewCategory
    const difficultyInput = asString(input.difficulty) as DifficultyLevel
    if (!questionId || !question || !answer) continue
    items.push({
      questionId,
      question: question.slice(0, 800),
      category: VALID_CATEGORIES.includes(category) ? category : "technical",
      difficulty: ["easy", "medium", "hard", "mixed", "faang"].includes(difficultyInput) ? difficultyInput : "medium",
      importance: VALID_IMPORTANCE.includes(asString(input.importance) as QuestionImportance)
        ? (asString(input.importance) as QuestionImportance)
        : undefined,
      expectedPoints: asStringArray(input.expectedPoints, 6).map((p) => p.slice(0, 200)),
      resumeGrounded: input.resumeGrounded === true,
      answer: answer.slice(0, 8000),
    })
  }
  if (items.length === 0) {
    return { ok: false, error: "No valid evaluation items were provided." }
  }
  return { ok: true, items }
}
