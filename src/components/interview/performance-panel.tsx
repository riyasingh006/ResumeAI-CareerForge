"use client"

import { motion } from "framer-motion"
import {
  TrendingUp, Award, Target, Lightbulb, BarChart3,
  Shield, Zap, BookOpen, Star, Sparkles, ClipboardList,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import type { AITip, InterviewQuestion, QuestionAttempt } from "@/types/interview"

interface PerformancePanelProps {
  questions: InterviewQuestion[]
  bookmarkedCount: number
  completedCount: number
  attempts: QuestionAttempt[]
}

interface ScoreMetric {
  value: number | null
}

interface ComputedPerformance {
  interviewScore: ScoreMetric
  difficultyScore: ScoreMetric
  confidenceScore: ScoreMetric
  technicalReadiness: ScoreMetric
  hiringProbability: ScoreMetric
  evaluatedCount: number
  answeredCount: number
}

const DIFFICULTY_WEIGHTS: Record<string, number> = {
  easy: 1,
  medium: 1.5,
  hard: 2,
  faang: 2.5,
  mixed: 1.5,
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null
  return values.reduce((a, b) => a + b, 0) / values.length
}

function calculatePerformance(
  questions: InterviewQuestion[],
  attempts: QuestionAttempt[]
): ComputedPerformance {
  const evaluated = attempts.filter((a) => typeof a.score === "number")
  const evaluatedScores = evaluated.map((a) => a.score as number)

  const interviewScoreValue = mean(evaluatedScores)

  const attemptedDifficulties = attempts
    .map((a) => DIFFICULTY_WEIGHTS[a.difficulty] ?? 1.5)
  const difficultyMean = mean(attemptedDifficulties)
  const difficultyValue = difficultyMean === null ? null : Math.round((difficultyMean / 2.5) * 100)

  const answeredRatio = questions.length > 0 ? attempts.length / questions.length : 0
  const avgWords =
    attempts.length > 0
      ? mean(attempts.map((a) => a.answer.trim().split(/\s+/).filter(Boolean).length)) ?? 0
      : 0
  const confidenceValue =
    attempts.length > 0
      ? Math.round(0.5 * answeredRatio * 100 + 0.5 * Math.min(1, avgWords / 60) * 100)
      : null

  const technicalCategories = new Set(["technical", "coding", "resume-based"])
  const technicalEvaluated = evaluated.filter((a) => technicalCategories.has(a.category))
  const technicalValue =
    mean(technicalEvaluated.map((a) => a.score as number)) ?? interviewScoreValue

  const hiringValue =
    evaluated.length >= 3 && interviewScoreValue !== null && technicalValue !== null && confidenceValue !== null
      ? Math.round(interviewScoreValue * 0.6 + technicalValue * 0.25 + confidenceValue * 0.15)
      : null

  return {
    interviewScore: { value: interviewScoreValue === null ? null : Math.round(interviewScoreValue) },
    difficultyScore: { value: difficultyValue },
    confidenceScore: { value: confidenceValue },
    technicalReadiness: { value: technicalValue === null ? null : Math.round(technicalValue) },
    hiringProbability: { value: hiringValue },
    evaluatedCount: evaluated.length,
    answeredCount: attempts.length,
  }
}

function generateAITips(
  questions: InterviewQuestion[],
  completedCount: number,
  perf: ComputedPerformance
): AITip[] {
  const highPriority = questions.filter(
    (q) => q.importance === "most-important" || q.importance === "frequently-asked"
  ).length

  const recruiterContent =
    perf.hiringProbability.value !== null
      ? `Based on ${perf.evaluatedCount} evaluated answer${perf.evaluatedCount === 1 ? "" : "s"}, your estimated hiring probability is ${perf.hiringProbability.value}%. Showcase your unique value proposition with specific, quantified examples.`
      : "Evaluate at least 3 answers to unlock your hiring probability estimate. Recruiters spend an average of 7 seconds scanning a resume — make every second count."

  return [
    {
      title: "Last Minute Tips",
      content:
        perf.answeredCount > 0
          ? "Focus on reviewing the questions you scored lowest on. Practice your answers out loud to improve fluency and confidence before the interview."
          : "Start by practicing the most important questions first. Even 30 minutes of focused practice can significantly boost your confidence.",
      icon: "zap",
    },
    {
      title: "Revision Tips",
      content: `Review ${highPriority} high-priority question${highPriority === 1 ? "" : "s"}. Focus on areas where you need improvement based on your evaluated answers and the difficulty breakdown.`,
      icon: "book",
    },
    {
      title: "Common Mistakes",
      content:
        "Not structuring answers (use STAR method), speaking too fast when nervous, not quantifying achievements, and failing to research the company before the interview.",
      icon: "shield",
    },
    {
      title: "Topper Tricks",
      content:
        "Top candidates always ask thoughtful questions at the end, use specific metrics to back their claims, and show genuine enthusiasm for the role and company.",
      icon: "star",
    },
    {
      title: "Recruiter Insights",
      content: recruiterContent,
      icon: "trending",
    },
  ]
}

const TIP_ICONS: Record<string, React.ReactNode> = {
  zap: <Zap className="h-4 w-4" />,
  book: <BookOpen className="h-4 w-4" />,
  shield: <Shield className="h-4 w-4" />,
  star: <Star className="h-4 w-4" />,
  trending: <TrendingUp className="h-4 w-4" />,
}

const TIP_COLORS: Record<string, string> = {
  zap: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  book: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  shield: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  star: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
  trending: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
}

export function PerformancePanel({ questions, bookmarkedCount, completedCount, attempts }: PerformancePanelProps) {
  const perf = calculatePerformance(questions, attempts)
  const tips = generateAITips(questions, completedCount, perf)

  const hasAnyData = perf.answeredCount > 0

  const scoreCards = [
    { label: "Interview Score", metric: perf.interviewScore, icon: Award },
    { label: "Difficulty Score", metric: perf.difficultyScore, icon: Target },
    { label: "Confidence Score", metric: perf.confidenceScore, icon: TrendingUp },
    { label: "Technical Readiness", metric: perf.technicalReadiness, icon: BarChart3 },
    { label: "Hiring Probability", metric: perf.hiringProbability, icon: Sparkles },
  ]

  return (
    <div className="space-y-5">
      <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Award className="h-4 w-4 text-primary" />
            Performance Score
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!hasAnyData && (
            <div className="flex items-start gap-2 rounded-lg border border-dashed p-3 bg-muted/20">
              <ClipboardList className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Not assessed yet. Practice answers with AI evaluation or complete a mock interview — your scores
                here are computed from your real, evaluated responses.
              </p>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {scoreCards.map((card, i) => {
              const Icon = card.icon
              const value = card.metric.value
              const color = value !== null ? getScoreColorClass(value) : "text-muted-foreground"
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="text-center p-3 rounded-xl bg-muted/30 border"
                >
                  <Icon className={cn("h-5 w-5 mx-auto mb-1", color)} />
                  <div className={cn("text-xl font-bold", color)}>
                    {value !== null ? `${value}%` : "—"}
                  </div>
                  <div className="text-[10px] text-muted-foreground">{card.label}</div>
                </motion.div>
              )
            })}
          </div>
          {hasAnyData && (
            <p className="text-[10px] text-muted-foreground text-center">
              Based on {perf.evaluatedCount} evaluated answer{perf.evaluatedCount === 1 ? "" : "s"}
              {perf.answeredCount > perf.evaluatedCount
                ? ` · ${perf.answeredCount - perf.evaluatedCount} pending evaluation`
                : ""}
            </p>
          )}

          <Separator />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="text-center p-3 rounded-lg bg-muted/20">
              <div className="text-2xl font-bold text-foreground">{questions.length}</div>
              <div className="text-[10px] text-muted-foreground">Total Questions</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/20">
              <div className="text-2xl font-bold text-emerald-500">{completedCount}</div>
              <div className="text-[10px] text-muted-foreground">Completed</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/20">
              <div className="text-2xl font-bold text-primary">{bookmarkedCount}</div>
              <div className="text-[10px] text-muted-foreground">Bookmarked</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/20">
              <div className="text-2xl font-bold text-amber-500">
                {Math.max(questions.length - completedCount, 0)}
              </div>
              <div className="text-[10px] text-muted-foreground">Remaining</div>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Target className="h-3.5 w-3.5" />
              Overall Progress
            </h4>
            <Progress value={questions.length > 0 ? (completedCount / questions.length) * 100 : 0} className="h-2.5" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{completedCount} of {questions.length} questions</span>
              <span>{questions.length > 0 ? Math.round((completedCount / questions.length) * 100) : 0}%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-500/5 to-muted/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            AI Tips & Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tips.map((tip, i) => (
            <motion.div
              key={tip.title}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.06 }}
              className={cn("p-3 rounded-lg border", TIP_COLORS[tip.icon] || "bg-muted/30")}
            >
              <div className="flex items-start gap-2">
                <div className="mt-0.5 flex-shrink-0">{TIP_ICONS[tip.icon]}</div>
                <div>
                  <h5 className="text-xs font-semibold mb-0.5">{tip.title}</h5>
                  <p className="text-xs text-muted-foreground leading-relaxed">{tip.content}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function getScoreColorClass(score: number): string {
  if (score >= 80) return "text-emerald-600 dark:text-emerald-400"
  if (score >= 60) return "text-blue-600 dark:text-blue-400"
  if (score >= 40) return "text-yellow-600 dark:text-yellow-400"
  return "text-red-600 dark:text-red-400"
}
