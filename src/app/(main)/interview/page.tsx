"use client"

import { useState, useCallback, useMemo, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  MessageSquare, Sparkles, Loader2, Search, Download, FileText,
  BookmarkCheck, Filter, X, ChevronLeft, ChevronRight,
  Printer, Copy, ArrowLeft, LayoutGrid, List,
} from "lucide-react"
import { useAppStore } from "@/store"
import { cn, generateId } from "@/lib/utils"
import type { InterviewQuestion, QuestionAttempt } from "@/types/interview"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { InterviewForm, type InterviewFormValues } from "@/components/interview/interview-form"
import { EnhancedQuestionCard } from "@/components/interview/enhanced-question-card"
import { PerformancePanel } from "@/components/interview/performance-panel"
import { ResumeUploadSection } from "@/components/interview/resume-upload-section"
import { InterviewScore } from "@/components/interview/interview-score"
import { MockInterview } from "@/components/interview/mock-interview"
import {
  buildResumeContext, generateInterviewQuestions, evaluateAnswers, InterviewApiError,
  type AnswerEvaluationResult,
} from "@/lib/interview/client-api"
import {
  exportToJSON, downloadPDF, downloadDOCX, copyToClipboard,
  printQuestions,
} from "@/lib/interview-export"
import { DIFFICULTY_LEVELS } from "@/lib/interview-data"

const PAGE_SIZE = 20
const MOCK_EVAL_CHUNK_SIZE = 8
const MAX_QUESTION_COUNT = 200

const ATTEMPTS_KEY = "resumeai-interview-attempts"
const BOOKMARKS_KEY = "resumeai-interview-bookmarks"
const CONFIG_KEY = "resumeai-interview-config"

const CATEGORY_LABELS: Record<string, string> = {
  technical: "Technical Knowledge",
  coding: "Problem Solving",
  hr: "HR & Communication",
  behavioral: "Behavioral",
  "resume-based": "Resume Depth",
  "mock-interview": "Mock Interview",
}

function bandFeedback(score: number): string {
  if (score >= 85) return "Strong performance — interview ready"
  if (score >= 70) return "Good — polish structure and specifics"
  if (score >= 50) return "Developing — review model answers"
  return "Needs work — focus here first"
}

export default function InterviewPage() {
  const { currentResume, resumes, recordActivity } = useAppStore()
  const [isGenerating, setIsGenerating] = useState(false)
  const [requestedCount, setRequestedCount] = useState(0)
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set())
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [showScore, setShowScore] = useState(false)
  const [mockMode, setMockMode] = useState(false)
  const [config, setConfig] = useState<InterviewFormValues | null>(null)
  const [initialFormValues, setInitialFormValues] = useState<Partial<InterviewFormValues> | undefined>(undefined)
  const [attempts, setAttempts] = useState<QuestionAttempt[]>([])
  const [evaluations, setEvaluations] = useState<Record<string, AnswerEvaluationResult>>({})
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null)
  const [isEvaluatingMock, setIsEvaluatingMock] = useState(false)
  const [mockEvalProgress, setMockEvalProgress] = useState<{ done: number; total: number } | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterDifficulty, setFilterDifficulty] = useState("all")
  const [filterImportance, setFilterImportance] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")
  const sessionIdRef = useRef<string>("")

  // Hydrate persisted state (deferred so it never blocks paint)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawAttempts = localStorage.getItem(ATTEMPTS_KEY)
        if (rawAttempts) {
          const parsed = JSON.parse(rawAttempts)
          if (Array.isArray(parsed)) setAttempts(parsed)
        }
        const rawBookmarks = localStorage.getItem(BOOKMARKS_KEY)
        if (rawBookmarks) {
          const parsed = JSON.parse(rawBookmarks)
          if (Array.isArray(parsed)) setBookmarks(new Set(parsed))
        }
        const rawConfig = localStorage.getItem(CONFIG_KEY)
        if (rawConfig) {
          const parsed = JSON.parse(rawConfig)
          if (parsed && typeof parsed === "object") setInitialFormValues(parsed)
        }
      } catch {
        // ignore corrupted persistence
      }
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    try { localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts)) } catch { /* quota */ }
  }, [attempts])

  useEffect(() => {
    try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...bookmarks])) } catch { /* quota */ }
  }, [bookmarks])

  const upsertAttempt = useCallback((attempt: QuestionAttempt) => {
    setAttempts(prev => {
      const next = prev.filter(a => a.questionId !== attempt.questionId)
      next.push(attempt)
      return next
    })
  }, [])

  const handleGenerate = useCallback(async (values: InterviewFormValues) => {
    setIsGenerating(true)
    setConfig(values)
    setMockMode(false)
    setShowScore(false)
    setCurrentPage(1)
    setSearchQuery("")
    setFilterDifficulty("all")
    setFilterImportance("all")

    const count = values.questionCount === "custom"
      ? Math.min(MAX_QUESTION_COUNT, Math.max(1, parseInt(values.customCount) || 10))
      : Math.min(MAX_QUESTION_COUNT, parseInt(values.questionCount) || 10)
    setRequestedCount(count)

    try {
      const selectedResume = values.category === "resume-based" || values.category === "mock-interview"
        ? resumes.find(r => r.id === values.resumeId) ?? null
        : null

      const response = await generateInterviewQuestions({
        category: values.category,
        count,
        difficulty: values.difficulty,
        language: values.programmingLanguage || undefined,
        topic: values.codingTopic || undefined,
        behavioralTopic: values.behavioralTopic || undefined,
        company: values.company || undefined,
        experienceLevel: values.experienceLevel,
        focus: values.interviewFocus,
        communicationLanguage:
          values.category === "hr" || values.category === "behavioral"
            ? values.communicationLanguage
            : undefined,
        resumeContext: selectedResume ? buildResumeContext(selectedResume) : null,
      })

      sessionIdRef.current = generateId()
      setQuestions(response.questions)

      try {
        localStorage.setItem(CONFIG_KEY, JSON.stringify(values))
      } catch { /* quota */ }

      if (response.warnings?.length) {
        toast.warning("Partial generation", { description: response.warnings[0] })
      } else {
        toast.success(`${response.count} question${response.count === 1 ? "" : "s"} generated`, {
          description: "Powered by Google Gemini with full answers, strategies, and tips.",
        })
      }
      recordActivity("interview")
    } catch (error: unknown) {
      const message =
        error instanceof InterviewApiError
          ? error.message
          : "Something went wrong while generating questions. Please try again."
      toast.error("Generation failed", { description: message })
    } finally {
      setIsGenerating(false)
    }
  }, [resumes, recordActivity])

  const handleSubmitPractice = useCallback(async (questionId: string, answer: string) => {
    const question = questions.find(q => q.id === questionId)
    if (!question || !sessionIdRef.current) return

    setEvaluatingId(questionId)
    const attempt: QuestionAttempt = {
      questionId,
      sessionId: sessionIdRef.current,
      resumeId: config?.category === "resume-based" ? config.resumeId : undefined,
      questionText: question.question,
      category: question.category,
      difficulty: question.difficulty,
      importance: question.importance,
      answer,
      timeSpent: 0,
      score: null,
      evaluatedAt: null,
    }
    upsertAttempt(attempt)

    try {
      const [result] = await evaluateAnswers([{
        questionId,
        question: question.question,
        category: question.category,
        difficulty: question.difficulty,
        importance: question.importance,
        resumeGrounded: question.category === "resume-based",
        answer,
      }])
      setEvaluations(prev => ({ ...prev, [questionId]: result }))
      upsertAttempt({ ...attempt, score: result.score, evaluatedAt: new Date().toISOString() })
    } catch (error: unknown) {
      const message =
        error instanceof InterviewApiError
          ? error.message
          : "Failed to evaluate your answer. Please try again."
      toast.error("Evaluation failed", { description: message })
    } finally {
      setEvaluatingId(null)
    }
  }, [questions, config, upsertAttempt])

  const handleMockComplete = useCallback(async (answers: { questionId: string; answer: string; timeSpent: number }[]) => {
    const answered = answers.filter(a => a.answer.trim().length > 0)
    if (answered.length === 0) {
      setMockMode(false)
      toast.info("No answers submitted", {
        description: "You skipped every question, so there is nothing to assess yet.",
      })
      return
    }

    setMockMode(false)
    setIsEvaluatingMock(true)
    setMockEvalProgress({ done: 0, total: answered.length })
    recordActivity("interview")

    let evaluated = 0
    let failed = 0

    for (let i = 0; i < answered.length; i += MOCK_EVAL_CHUNK_SIZE) {
      const batch = answered.slice(i, i + MOCK_EVAL_CHUNK_SIZE)
      setMockEvalProgress({ done: i, total: answered.length })
      const items = batch.flatMap(a => {
        const question = questions.find(q => q.id === a.questionId)
        if (!question) return []
        return [{
          questionId: a.questionId,
          question: question.question,
          category: question.category,
          difficulty: question.difficulty,
          importance: question.importance,
          resumeGrounded: question.category === "resume-based",
          answer: a.answer,
        }]
      })
      if (items.length === 0) continue

      try {
        const results = await evaluateAnswers(items)
        for (const result of results) {
          const question = questions.find(q => q.id === result.questionId)
          const answerMeta = batch.find(a => a.questionId === result.questionId)
          if (!question || !answerMeta) continue
          upsertAttempt({
            questionId: result.questionId,
            sessionId: sessionIdRef.current || "mock",
            resumeId: config?.category === "resume-based" ? config.resumeId : undefined,
            questionText: question.question,
            category: question.category,
            difficulty: question.difficulty,
            importance: question.importance,
            answer: answerMeta.answer,
            timeSpent: answerMeta.timeSpent,
            score: result.score,
            evaluatedAt: new Date().toISOString(),
          })
          setEvaluations(prev => ({ ...prev, [result.questionId]: result }))
          evaluated++
        }
      } catch {
        failed += batch.length
      }
    }

    setIsEvaluatingMock(false)
    setMockEvalProgress(null)

    if (evaluated > 0) {
      if (failed > 0) {
        toast.warning("Mock interview finished with issues", {
          description: `${evaluated} answer${evaluated === 1 ? "" : "s"} evaluated. ${failed} could not be evaluated — you can retry them later.`,
        })
      } else {
        toast.success("Mock interview assessed", {
          description: `${evaluated} answer${evaluated === 1 ? "" : "s"} evaluated by AI.`,
        })
      }
      setShowScore(true)
    } else {
      toast.error("Evaluation failed", {
        description: "None of your answers could be evaluated. Please check your connection and try again.",
      })
    }
  }, [questions, config, upsertAttempt, recordActivity])

  const handleShowScore = useCallback(() => {
    const evaluated = attempts.filter(a => typeof a.score === "number")
    if (evaluated.length === 0) {
      toast.info("Not assessed yet", {
        description: "Practice at least one answer with AI evaluation, or complete a mock interview, to see your performance score.",
      })
      return
    }
    setShowScore(true)
  }, [attempts])

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }, [])

  const toggleComplete = useCallback((id: string) => {
    setCompleted(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }, [])

  const startNewSession = useCallback(() => {
    setConfig(null)
    setQuestions([])
    setMockMode(false)
    setShowScore(false)
    setEvaluations({})
  }, [])

  const filteredQuestions = useMemo(() => {
    let qs = questions
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      qs = qs.filter(qu => qu.question.toLowerCase().includes(q) || qu.answers.some(a => a.content.toLowerCase().includes(q)))
    }
    if (filterDifficulty !== "all") qs = qs.filter(qu => qu.difficulty === filterDifficulty)
    if (filterImportance !== "all") qs = qs.filter(qu => qu.importance === filterImportance)
    return qs
  }, [questions, searchQuery, filterDifficulty, filterImportance])

  const totalPages = Math.ceil(filteredQuestions.length / PAGE_SIZE)
  const paginatedQuestions = filteredQuestions.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const bookmarkedCount = bookmarks.size
  const completedCount = completed.size

  const hasActiveQuestions = questions.length > 0 && !mockMode && !showScore && !isEvaluatingMock

  const scoreData = useMemo(() => {
    const evaluated = attempts.filter(a => typeof a.score === "number") as (QuestionAttempt & { score: number })[]
    if (evaluated.length === 0) return null

    const overallScore = Math.round(evaluated.reduce((sum, a) => sum + a.score, 0) / evaluated.length)

    const byCategory = new Map<string, number[]>()
    for (const a of evaluated) {
      const list = byCategory.get(a.category) ?? []
      list.push(a.score)
      byCategory.set(a.category, list)
    }
    const categoryBreakdown = [...byCategory.entries()]
      .map(([category, scores]) => ({
        category: CATEGORY_LABELS[category] ?? category,
        score: Math.round(scores.reduce((s, v) => s + v, 0) / scores.length),
        feedback: "",
      }))
      .sort((a, b) => b.score - a.score)
      .map(entry => ({ ...entry, feedback: bandFeedback(entry.score) }))

    const weakest = categoryBreakdown[categoryBreakdown.length - 1]
    const improvementTips: string[] = []
    if (weakest && weakest.score < 80) {
      improvementTips.push(
        `Your weakest area was ${weakest.category} (${weakest.score}%). Re-read the model answers there and practice 3 more questions in that category.`
      )
    }
    const conceptCounts = new Map<string, number>()
    for (const a of evaluated) {
      const ev = evaluations[a.questionId]
      if (!ev) continue
      for (const c of ev.missingConcepts) {
        conceptCounts.set(c, (conceptCounts.get(c) ?? 0) + 1)
      }
    }
    const topMissing = [...conceptCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c)
    if (topMissing.length) {
      improvementTips.push(`Concepts repeatedly missing from your answers: ${topMissing.join(", ")}. Revise these first.`)
    }
    const avgWords =
      evaluated.reduce((sum, a) => sum + a.answer.trim().split(/\s+/).filter(Boolean).length, 0) / evaluated.length
    if (avgWords < 40) {
      improvementTips.push("Your answers average under 40 words — expand them with concrete examples, metrics, and outcomes.")
    }
    improvementTips.push(
      "Structure responses with STAR (Situation, Task, Action, Result) for behavioral and HR questions.",
      "Run another mock interview under time pressure to build stamina and confidence."
    )

    return {
      overallScore,
      categoryBreakdown,
      improvementTips: improvementTips.slice(0, 5),
      evaluatedCount: evaluated.length,
    }
  }, [attempts, evaluations])

  return (
    <div className="w-full max-w-[1600px] mx-auto overflow-x-hidden px-4 sm:px-5 md:px-6 lg:px-8 py-5 sm:py-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Interview Prep</h1>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              Premium AI-powered interview preparation platform
            </p>
          </div>
          {hasActiveQuestions && (
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => downloadPDF(questions, config?.category || "interview", config?.programmingLanguage, config?.company)}>
                <Download className="h-3.5 w-3.5" /> PDF
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => downloadDOCX(questions, config?.category || "interview", config?.programmingLanguage, config?.company)}>
                <FileText className="h-3.5 w-3.5" /> DOCX
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => copyToClipboard(questions)}>
                <Copy className="h-3.5 w-3.5" /> Copy
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => printQuestions(questions, config?.category || "interview", config?.programmingLanguage, config?.company)}>
                <Printer className="h-3.5 w-3.5" /> Print
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => {
                const json = exportToJSON(questions, config?.category || "interview", config?.programmingLanguage, config?.company)
                const blob = new Blob([json], { type: "application/json" })
                const a = document.createElement("a")
                a.href = URL.createObjectURL(blob)
                a.download = "interview-questions.json"
                a.click()
              }}>
                JSON
              </Button>
              <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={handleShowScore}>
                <Sparkles className="h-3.5 w-3.5" /> Score
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(360px,40%)_1fr] 2xl:grid-cols-[minmax(400px,38%)_1fr] gap-6 lg:gap-8">
          <div className="space-y-4 w-full min-w-0">
            {!hasActiveQuestions && !showScore && !mockMode && !isEvaluatingMock && (
              <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Configure Session
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <InterviewForm
                    onGenerate={handleGenerate}
                    isGenerating={isGenerating}
                    hasResume={!!currentResume || resumes.length > 0}
                    initialValues={initialFormValues}
                  />
                </CardContent>
              </Card>
            )}

            {hasActiveQuestions && (
              <Card className="border-0 shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Filter className="h-4 w-4 text-primary" />
                    Filters
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Search questions..."
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
                      className="pl-8 h-9 text-xs"
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2">
                        <X className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Difficulty</label>
                      <Select value={filterDifficulty} onValueChange={(v) => { setFilterDifficulty(v); setCurrentPage(1) }}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          {DIFFICULTY_LEVELS.map(d => (
                            <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-muted-foreground">Importance</label>
                      <Select value={filterImportance} onValueChange={(v) => { setFilterImportance(v); setCurrentPage(1) }}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="most-important">🔥 Most Important</SelectItem>
                          <SelectItem value="frequently-asked">⭐⭐ Frequently Asked</SelectItem>
                          <SelectItem value="high-probability">⭐ High Probability</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="least-important">Least Important</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <Badge variant="secondary" className="text-[10px] gap-1">
                      <FileText className="h-3 w-3" />
                      {filteredQuestions.length} questions
                    </Badge>
                    <Badge variant="info" className="text-[10px] gap-1">
                      <BookmarkCheck className="h-3 w-3" />
                      {bookmarkedCount} saved
                    </Badge>
                  </div>
                  <div className="flex gap-1 pt-1">
                    <Button
                      variant={viewMode === "list" ? "default" : "outline"}
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => setViewMode("list")}
                    >
                      <List className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant={viewMode === "grid" ? "default" : "outline"}
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => setViewMode("grid")}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto h-7 text-xs gap-1"
                      onClick={startNewSession}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      New Session
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {(hasActiveQuestions || showScore) && !isEvaluatingMock && (
              <PerformancePanel
                questions={questions}
                bookmarkedCount={bookmarkedCount}
                completedCount={completedCount}
                attempts={attempts}
              />
            )}

            {!hasActiveQuestions && !showScore && !mockMode && !isEvaluatingMock && (
              <ResumeUploadSection />
            )}
          </div>

          <div className="space-y-4 min-h-[520px] w-full min-w-0">
            {isGenerating && (
              <Card className="border-0 shadow-lg">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                  </motion.div>
                  <p className="text-sm font-medium">
                    Generating {requestedCount > 0 ? `${requestedCount} ` : ""}questions with Gemini AI...
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Creating premium answers, strategies, and tips{requestedCount > 24 ? " — large sets can take a few minutes" : ""}
                  </p>
                  <div className="w-48 h-1.5 bg-muted rounded-full mt-4 overflow-hidden">
                    <motion.div
                      className="h-full bg-primary rounded-full"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {mockMode && (
              <div className="space-y-3">
                <Button
                  variant="ghost" size="sm" className="gap-1.5"
                  onClick={() => { setMockMode(false); setQuestions([]) }}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Configuration
                </Button>
                <MockInterview questions={questions} onComplete={handleMockComplete} />
              </div>
            )}

            {isEvaluatingMock && (
              <Card className="border-0 shadow-lg">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                  <p className="text-sm font-medium">Assessing your mock interview...</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {mockEvalProgress
                      ? `Evaluating answer ${Math.min(mockEvalProgress.done + 1, mockEvalProgress.total)} of ${mockEvalProgress.total}`
                      : "Preparing evaluation"}
                  </p>
                  {mockEvalProgress && (
                    <div className="w-48 h-1.5 bg-muted rounded-full mt-4 overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${Math.round((mockEvalProgress.done / mockEvalProgress.total) * 100)}%` }}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {showScore && scoreData && (
              <div className="space-y-4">
                <Button
                  variant="ghost" size="sm" className="gap-1.5"
                  onClick={() => setShowScore(false)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Questions
                </Button>
                <InterviewScore
                  overallScore={scoreData.overallScore}
                  categoryBreakdown={scoreData.categoryBreakdown}
                  averageScore={70}
                  improvementTips={scoreData.improvementTips}
                />
                <p className="text-[10px] text-muted-foreground text-center">
                  Computed from {scoreData.evaluatedCount} AI-evaluated answer{scoreData.evaluatedCount === 1 ? "" : "s"} · benchmark comparison vs. average candidate (70)
                </p>
              </div>
            )}

            {hasActiveQuestions && !mockMode && !showScore && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold flex items-center gap-2">
                    Generated Questions
                    <Badge variant="outline" className="text-[10px]">{filteredQuestions.length}</Badge>
                  </h2>
                </div>

                <div className={cn(viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : "space-y-2")}>
                  <AnimatePresence mode="popLayout">
                    {paginatedQuestions.map((q, i) => (
                      <EnhancedQuestionCard
                        key={q.id}
                        question={q}
                        index={i}
                        onBookmark={toggleBookmark}
                        onComplete={toggleComplete}
                        bookmarked={bookmarks.has(q.id)}
                        completed={completed.has(q.id)}
                        evaluation={evaluations[q.id] ?? null}
                        isEvaluating={evaluatingId === q.id}
                        onSubmitAnswer={handleSubmitPractice}
                      />
                    ))}
                  </AnimatePresence>
                </div>

                {filteredQuestions.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No questions match your filters.</p>
                    <Button variant="link" size="sm" onClick={() => { setSearchQuery(""); setFilterDifficulty("all"); setFilterImportance("all") }}>
                      Clear all filters
                    </Button>
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-3">
                    <Button
                      variant="outline" size="sm" className="h-8 w-8 p-0"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      let pageNum: number
                      if (totalPages <= 7) pageNum = i + 1
                      else if (currentPage <= 4) pageNum = i + 1
                      else if (currentPage >= totalPages - 3) pageNum = totalPages - 6 + i
                      else pageNum = currentPage - 3 + i
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          className="h-8 w-8 p-0 text-xs"
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      )
                    })}
                    <Button
                      variant="outline" size="sm" className="h-8 w-8 p-0"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}

            {!isGenerating && !hasActiveQuestions && !showScore && !mockMode && !isEvaluatingMock && (
              <Card className="border-0 shadow-md border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="text-6xl mb-4">🎯</div>
                  <h3 className="text-lg font-semibold mb-2">Ready to Practice?</h3>
                  <p className="text-sm text-muted-foreground max-w-md mb-6">
                    Configure your interview session on the left and generate questions tailored
                    to your needs. Choose from Technical, Coding, HR, Behavioral, Resume Based,
                    or take a full Mock Interview.
                  </p>
                  <div className="grid grid-cols-3 gap-4 text-center text-xs text-muted-foreground">
                    <div className="p-3 rounded-lg bg-muted/30">
                      <div className="text-2xl mb-1">📚</div>
                      <span className="font-medium">Unlimited Questions</span>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <div className="text-2xl mb-1">🤖</div>
                      <span className="font-medium">AI-Powered Answers</span>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <div className="text-2xl mb-1">📊</div>
                      <span className="font-medium">Performance Score</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
