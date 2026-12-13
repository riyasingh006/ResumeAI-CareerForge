"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ChevronDown, Bookmark, BookmarkCheck, CheckCircle2, Circle,
  Code, Lightbulb, Target, AlertTriangle, TrendingUp,
  MessageSquare, User, Brain, FileText, Mic, Clock,
  Sparkles, Loader2, ThumbsUp, ThumbsDown, Search, PenLine,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { InterviewQuestion } from "@/types/interview"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { getImportanceLabel, getImportanceColor } from "@/lib/interview-export"
import type { AnswerEvaluationResult } from "@/lib/interview/client-api"

interface EnhancedQuestionCardProps {
  question: InterviewQuestion
  index: number
  onBookmark?: (id: string) => void
  onComplete?: (id: string) => void
  bookmarked?: boolean
  completed?: boolean
  evaluation?: AnswerEvaluationResult | null
  isEvaluating?: boolean
  onSubmitAnswer?: (questionId: string, answer: string) => void
}

const CATEGORY_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  technical: { label: "Technical", icon: <Code className="h-3.5 w-3.5" />, color: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/20" },
  coding: { label: "Coding", icon: <Code className="h-3.5 w-3.5" />, color: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20" },
  hr: { label: "HR", icon: <User className="h-3.5 w-3.5" />, color: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/20" },
  behavioral: { label: "Behavioral", icon: <Brain className="h-3.5 w-3.5" />, color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" },
  "resume-based": { label: "Resume Based", icon: <FileText className="h-3.5 w-3.5" />, color: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/20" },
  "mock-interview": { label: "Mock", icon: <Mic className="h-3.5 w-3.5" />, color: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/20" },
}

const DIFFICULTY_CONFIG: Record<string, { label: string; color: string }> = {
  easy: { label: "Easy", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20" },
  medium: { label: "Medium", color: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/20" },
  hard: { label: "Hard", color: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20" },
  mixed: { label: "Mixed", color: "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/20" },
  faang: { label: "FAANG", color: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/20" },
}

const ANSWER_TAB_LABELS: Record<string, string> = {
  strong: "Strong Answer",
  best: "Best Answer",
  topper: "Topper Answer",
  professional: "Professional",
  beginner: "Beginner Friendly",
}

export function EnhancedQuestionCard({
  question, index, onBookmark, onComplete, bookmarked, completed,
  evaluation, isEvaluating, onSubmitAnswer,
}: EnhancedQuestionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [activeAnswer, setActiveAnswer] = useState("best")
  const [practiceAnswer, setPracticeAnswer] = useState("")
  const cat = CATEGORY_CONFIG[question.category] || CATEGORY_CONFIG.technical
  const diff = DIFFICULTY_CONFIG[question.difficulty] || DIFFICULTY_CONFIG.medium
  const impColor = getImportanceColor(question.importance)

  const canSubmitPractice = practiceAnswer.trim().length >= 10 && !isEvaluating

  const handlePracticeSubmit = () => {
    if (!canSubmitPractice || !onSubmitAnswer) return
    onSubmitAnswer(question.id, practiceAnswer.trim())
  }

  const scoreColor = (score: number) =>
    score >= 80 ? "text-emerald-600 dark:text-emerald-400" : score >= 60 ? "text-yellow-600 dark:text-yellow-400" : "text-red-600 dark:text-red-400"
  const scoreBg = (score: number) =>
    score >= 80 ? "bg-emerald-500/10 border-emerald-500/20" : score >= 60 ? "bg-yellow-500/10 border-yellow-500/20" : "bg-red-500/10 border-red-500/20"

  const sortedAnswers = useMemo(() => {
    const order: Record<string, number> = { best: 0, topper: 1, strong: 2, professional: 3, beginner: 4 }
    return [...question.answers].sort((a, b) => (order[a.type] ?? 99) - (order[b.type] ?? 99))
  }, [question.answers])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
    >
      <Card className={cn(
        "border-0 shadow-sm transition-all duration-200",
        isExpanded && "shadow-md ring-1 ring-primary/10",
        completed && "opacity-75"
      )}>
        <CardContent className="p-0">
          <div className="flex items-start gap-3 p-4">
            <button
              onClick={() => onComplete?.(question.id)}
              className="mt-1 flex-shrink-0"
              title={completed ? "Mark incomplete" : "Mark complete"}
            >
              {completed ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground/40 hover:text-muted-foreground/70 transition-colors" />
              )}
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex-1 text-left"
            >
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <Badge variant="outline" className={cn("text-[10px] font-medium h-5", cat.color)}>
                  <span className="flex items-center gap-1">{cat.icon}{cat.label}</span>
                </Badge>
                <Badge variant="outline" className={cn("text-[10px] font-medium h-5", diff.color)}>
                  {diff.label}
                </Badge>
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                  style={{ background: `${impColor}18`, color: impColor }}
                >
                  {getImportanceLabel(question.importance)}
                </span>
                {question.company && (
                  <Badge variant="outline" className="text-[10px] font-medium h-5 bg-muted/50">
                    {question.company}
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium leading-relaxed text-foreground pr-4">
                {question.question}
              </p>
            </button>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Button
                variant="ghost" size="sm" className="h-8 w-8 p-0"
                onClick={() => onBookmark?.(question.id)}
              >
                {bookmarked ? (
                  <BookmarkCheck className="h-4 w-4 text-primary" />
                ) : (
                  <Bookmark className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="text-muted-foreground"
              >
                <ChevronDown className="h-5 w-5" />
              </motion.div>
            </div>
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="border-t px-4 pb-4 pt-3 space-y-4">
                  <Tabs value={activeAnswer} onValueChange={setActiveAnswer}>
                    <TabsList className="w-full h-auto flex-wrap gap-1 bg-transparent p-0">
                      {sortedAnswers.map(a => (
                        <TabsTrigger
                          key={a.type}
                          value={a.type}
                          className={cn(
                            "text-xs px-3 py-1.5 h-auto data-[state=active]:shadow-sm",
                            a.type === "best" && "data-[state=active]:bg-emerald-500/10 data-[state=active]:text-emerald-700 dark:data-[state=active]:text-emerald-400",
                            a.type === "topper" && "data-[state=active]:bg-violet-500/10 data-[state=active]:text-violet-700 dark:data-[state=active]:text-violet-400",
                            a.type === "strong" && "data-[state=active]:bg-blue-500/10 data-[state=active]:text-blue-700 dark:data-[state=active]:text-blue-400",
                            a.type === "professional" && "data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-700 dark:data-[state=active]:text-amber-400",
                            a.type === "beginner" && "data-[state=active]:bg-rose-500/10 data-[state=active]:text-rose-700 dark:data-[state=active]:text-rose-400",
                          )}
                        >
                          {ANSWER_TAB_LABELS[a.type]}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {sortedAnswers.map(a => (
                      <TabsContent key={a.type} value={a.type} className="mt-2">
                        <div className="rounded-lg bg-muted/40 p-4">
                          <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/85">
                            {a.content}
                          </p>
                        </div>
                      </TabsContent>
                    ))}
                  </Tabs>

                  {question.strategy && (
                    <div className="rounded-lg border border-amber-500/15 bg-amber-500/5 p-4 space-y-3">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        <Target className="h-3.5 w-3.5" />
                        Answer Strategy
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-foreground">How interviewer expects: </span>
                          <span className="text-muted-foreground">{question.strategy.howInterviewerExpects}</span>
                        </div>
                        <div>
                          <span className="font-medium text-foreground">Why this answer is strong: </span>
                          <span className="text-muted-foreground">{question.strategy.whyStrong}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <h5 className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1.5 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Mistakes to Avoid
                          </h5>
                          <ul className="space-y-1">
                            {question.strategy.mistakesToAvoid.map((m, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                <span className="mt-1 h-1 w-1 rounded-full bg-red-400 flex-shrink-0" />
                                {m}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h5 className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1.5 flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            Communication Tips
                          </h5>
                          <ul className="space-y-1">
                            {question.strategy.communicationTips.map((t, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                <span className="mt-1 h-1 w-1 rounded-full bg-blue-400 flex-shrink-0" />
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {question.strategy.followUpQuestions.slice(0, 3).map((f, i) => (
                          <span key={i} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-background border text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {question.codingSolution && (
                    <div className="rounded-lg border border-emerald-500/15 bg-emerald-500/5 p-4 space-y-3">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        <Code className="h-3.5 w-3.5" />
                        Coding Solution
                      </h4>
                      <Tabs defaultValue="optimized">
                        <TabsList className="h-8">
                          <TabsTrigger value="optimized" className="text-xs px-3">Optimized</TabsTrigger>
                          <TabsTrigger value="brute-force" className="text-xs px-3">Brute Force</TabsTrigger>
                        </TabsList>
                        <TabsContent value="optimized" className="mt-2 space-y-2">
                          <p className="text-xs text-muted-foreground">{question.codingSolution.optimized.approach}</p>
                          <pre className="rounded-lg bg-[#1e293b] p-3 overflow-x-auto text-xs leading-relaxed text-slate-200 font-mono">
                            <code>{question.codingSolution.optimized.code}</code>
                          </pre>
                          <div className="flex gap-3 text-xs">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                              ⏱ {question.codingSolution.optimized.timeComplexity}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                              💾 {question.codingSolution.optimized.spaceComplexity}
                            </span>
                          </div>
                        </TabsContent>
                        <TabsContent value="brute-force" className="mt-2 space-y-2">
                          <p className="text-xs text-muted-foreground">{question.codingSolution.bruteForce.approach}</p>
                          <pre className="rounded-lg bg-[#1e293b] p-3 overflow-x-auto text-xs leading-relaxed text-slate-200 font-mono">
                            <code>{question.codingSolution.bruteForce.code}</code>
                          </pre>
                          <div className="flex gap-3 text-xs">
                            <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-600 dark:text-red-400">
                              ⏱ {question.codingSolution.bruteForce.timeComplexity}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                              💾 {question.codingSolution.bruteForce.spaceComplexity}
                            </span>
                          </div>
                        </TabsContent>
                      </Tabs>
                      <div className="text-xs text-muted-foreground p-2 rounded bg-background/50">
                        <span className="font-medium text-foreground">Best Interview Approach: </span>
                        {question.codingSolution.bestInterviewApproach}
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1">Common Mistakes</h5>
                        <ul className="space-y-0.5">
                          {question.codingSolution.commonMistakes.map((m, i) => (
                            <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                              <span className="mt-1 h-1 w-1 rounded-full bg-red-400 flex-shrink-0" />
                              {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {question.projectDetail && (
                    <div className="rounded-lg border border-cyan-500/15 bg-cyan-500/5 p-4 space-y-3">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                        <FileText className="h-3.5 w-3.5" />
                        Project Deep Dive
                      </h4>
                      <div className="text-xs space-y-2">
                        <div><span className="font-medium text-foreground">Architecture: </span><span className="text-muted-foreground">{question.projectDetail.explainArchitecture}</span></div>
                        <div>
                          <span className="font-medium text-foreground">Challenges: </span>
                          <ul className="list-disc list-inside text-muted-foreground mt-0.5">
                            {question.projectDetail.challenges.map((c, i) => <li key={i}>{c}</li>)}
                          </ul>
                        </div>
                        <div><span className="font-medium text-foreground">Scalability: </span><span className="text-muted-foreground">{question.projectDetail.scalability}</span></div>
                        <div><span className="font-medium text-foreground">Security: </span><span className="text-muted-foreground">{question.projectDetail.security}</span></div>
                      </div>
                    </div>
                  )}

                  {question.tips.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                        Tips:
                      </span>
                      {question.tips.map((t, i) => (
                        <span key={i} className="px-2 py-1 rounded-md bg-muted text-xs text-muted-foreground">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {onSubmitAnswer && (
                    <div className="rounded-lg border border-primary/15 bg-primary/5 p-4 space-y-3">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                        <PenLine className="h-3.5 w-3.5" />
                        Practice Your Answer
                      </h4>
                      <Textarea
                        placeholder="Type how you would answer this in a real interview, then get AI feedback with a score..."
                        value={practiceAnswer}
                        onChange={(e) => setPracticeAnswer(e.target.value)}
                        rows={4}
                        className="bg-background text-sm resize-y"
                        disabled={isEvaluating}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[10px] text-muted-foreground">
                          {practiceAnswer.trim().length < 10
                            ? "Write at least 10 characters to evaluate"
                            : `${practiceAnswer.trim().length} characters`}
                        </p>
                        <Button
                          size="sm"
                          className="gap-1.5 h-8"
                          disabled={!canSubmitPractice}
                          onClick={handlePracticeSubmit}
                        >
                          {isEvaluating ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Evaluating...
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-3.5 w-3.5" />
                              Evaluate with AI
                            </>
                          )}
                        </Button>
                      </div>

                      {evaluation && !isEvaluating && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-3 pt-1"
                        >
                          <div className={cn("flex items-center gap-3 rounded-lg border p-3", scoreBg(evaluation.score))}>
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-background border shadow-sm">
                              <span className={cn("text-lg font-bold", scoreColor(evaluation.score))}>
                                {evaluation.score}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-semibold">AI Score: {evaluation.score}/100</p>
                              <p className="text-xs text-muted-foreground">
                                {evaluation.score >= 80
                                  ? "Strong answer — interview ready."
                                  : evaluation.score >= 60
                                    ? "Decent answer — tighten the gaps below."
                                    : "Needs work — review the model answer."}
                              </p>
                            </div>
                          </div>

                          {(evaluation.strengths.length > 0 || evaluation.weaknesses.length > 0) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {evaluation.strengths.length > 0 && (
                                <div>
                                  <h5 className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1.5 flex items-center gap-1">
                                    <ThumbsUp className="h-3 w-3" />
                                    Strengths
                                  </h5>
                                  <ul className="space-y-1">
                                    {evaluation.strengths.map((s, i) => (
                                      <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                        <span className="mt-1 h-1 w-1 rounded-full bg-emerald-400 flex-shrink-0" />
                                        {s}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {evaluation.weaknesses.length > 0 && (
                                <div>
                                  <h5 className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1.5 flex items-center gap-1">
                                    <ThumbsDown className="h-3 w-3" />
                                    Weaknesses
                                  </h5>
                                  <ul className="space-y-1">
                                    {evaluation.weaknesses.map((w, i) => (
                                      <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                        <span className="mt-1 h-1 w-1 rounded-full bg-red-400 flex-shrink-0" />
                                        {w}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}

                          {evaluation.missingConcepts.length > 0 && (
                            <div>
                              <h5 className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1.5 flex items-center gap-1">
                                <Search className="h-3 w-3" />
                                Missing Concepts
                              </h5>
                              <div className="flex flex-wrap gap-1.5">
                                {evaluation.missingConcepts.map((m, i) => (
                                  <span key={i} className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 text-[10px] font-medium">
                                    {m}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {evaluation.improvedAnswer && (
                            <div className="rounded-lg bg-muted/40 p-3">
                              <p className="text-xs font-semibold mb-1.5 flex items-center gap-1">
                                <TrendingUp className="h-3 w-3 text-emerald-500" />
                                Improved Answer
                              </p>
                              <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/85">
                                {evaluation.improvedAnswer}
                              </p>
                            </div>
                          )}

                          {evaluation.interviewTip && (
                            <div className="rounded-lg border border-blue-500/15 bg-blue-500/5 p-3">
                              <p className="text-xs text-muted-foreground">
                                <span className="font-medium text-blue-600 dark:text-blue-400">Interview Tip: </span>
                                {evaluation.interviewTip}
                              </p>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-muted-foreground">
                      {completed ? "✓ Completed" : "Click checkbox to mark complete"}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  )
}
