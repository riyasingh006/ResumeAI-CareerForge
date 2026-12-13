"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Lightbulb,
  Award,
} from "lucide-react"
import { cn, formatScore } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"

interface CategoryBreakdown {
  category: string
  score: number
  feedback: string
}

interface InterviewScoreProps {
  overallScore: number
  categoryBreakdown: CategoryBreakdown[]
  averageScore?: number
  improvementTips: string[]
  className?: string
}

function getScoreColor(score: number): string {
  if (score >= 90) return "#10b981"
  if (score >= 75) return "#3b82f6"
  if (score >= 60) return "#eab308"
  if (score >= 40) return "#f97316"
  return "#ef4444"
}

function getScoreGradientId(score: number): string {
  if (score >= 90) return "interview-grad-emerald"
  if (score >= 75) return "interview-grad-blue"
  if (score >= 60) return "interview-grad-yellow"
  if (score >= 40) return "interview-grad-orange"
  return "interview-grad-red"
}

export function InterviewScore({
  overallScore,
  categoryBreakdown,
  averageScore = 70,
  improvementTips,
  className,
}: InterviewScoreProps) {
  const [mounted, setMounted] = useState(false)
  const size = 180
  const strokeWidth = 12
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const color = getScoreColor(overallScore)
  const gradientId = getScoreGradientId(overallScore)
  const offset = circumference - (mounted ? (overallScore / 100) * circumference : 0)

  const comparison = overallScore - averageScore

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className={cn("space-y-6", className)}>
      <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Award className="h-4 w-4 text-primary" />
            {"Interview Performance"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center gap-4">
            <div className="relative" style={{ width: size, height: size }}>
              <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="rotate-[-90deg]"
              >
                <defs>
                  <linearGradient id={`${gradientId}-start`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={color} stopOpacity="1" />
                    <stop offset="100%" stopColor={color} stopOpacity="0.6" />
                  </linearGradient>
                </defs>
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={strokeWidth}
                  className="text-muted/50"
                />
                <motion.circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={`url(#${gradientId}-start)`}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: offset }}
                  transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.span
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className="font-bold tracking-tight"
                  style={{ fontSize: size * 0.22, color, lineHeight: 1 }}
                >
                  {overallScore}
                </motion.span>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
                >
                  {"Score"}
                </motion.span>
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="text-center"
            >
              <p className="text-sm font-semibold" style={{ color }}>
                {formatScore(overallScore)}
              </p>
              <div className="mt-1 flex items-center justify-center gap-1">
                {comparison > 0 ? (
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                ) : comparison < 0 ? (
                  <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                ) : (
                  <Minus className="h-3.5 w-3.5 text-muted-foreground" />
                )}
                <span
                  className={cn(
                    "text-xs font-medium",
                    comparison > 0
                      ? "text-emerald-500"
                      : comparison < 0
                        ? "text-red-500"
                        : "text-muted-foreground"
                  )}
                >
                  {comparison > 0 ? "+" : ""}
                  {comparison.toFixed(0)} {"vs average"}
                </span>
              </div>
            </motion.div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="flex items-center gap-2 text-sm font-semibold">
              <Target className="h-4 w-4 text-primary" />
              {"Category Breakdown"}
            </h4>
            <div className="space-y-3">
              {categoryBreakdown.map((cat, i) => (
                <motion.div
                  key={cat.category}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{cat.category}</span>
                    <span
                      className="text-sm font-bold"
                      style={{ color: getScoreColor(cat.score) }}
                    >
                      {cat.score}%
                    </span>
                  </div>
                  <Progress
                    value={cat.score}
                    className="h-2"
                    indicatorClassName={cn(
                      cat.score >= 90
                        ? "!bg-emerald-500"
                        : cat.score >= 75
                          ? "!bg-blue-500"
                          : cat.score >= 60
                            ? "!bg-yellow-500"
                            : cat.score >= 40
                              ? "!bg-orange-500"
                              : "!bg-red-500"
                    )}
                  />
                  <p className="text-xs text-muted-foreground">{cat.feedback}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {improvementTips.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-semibold">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  {"Improvement Tips"}
                </h4>
                <ul className="space-y-2">
                  {improvementTips.map((tip, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + i * 0.05 }}
                      className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground"
                    >
                      <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                        {i + 1}
                      </span>
                      {tip}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
