"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Clock,
  ChevronRight,
  CheckCircle2,
  Circle,
  BookOpen,
  ArrowRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { RoadmapItem } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"

interface RoadmapViewProps {
  items: RoadmapItem[]
  onStepComplete?: (index: number) => void
}

const difficultyColors: Record<string, string> = {
  beginner: "border-emerald-500 bg-emerald-500",
  intermediate: "border-yellow-500 bg-yellow-500",
  advanced: "border-blue-500 bg-blue-500",
  hard: "border-red-500 bg-red-500",
  easy: "border-emerald-500 bg-emerald-500",
  medium: "border-yellow-500 bg-yellow-500",
}

const difficultyTextColors: Record<string, string> = {
  beginner: "text-emerald-700 dark:text-emerald-400",
  intermediate: "text-yellow-700 dark:text-yellow-400",
  advanced: "text-blue-700 dark:text-blue-400",
  hard: "text-red-700 dark:text-red-400",
  easy: "text-emerald-700 dark:text-emerald-400",
  medium: "text-yellow-700 dark:text-yellow-400",
}

export function RoadmapView({ items, onStepComplete }: RoadmapViewProps) {
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())
  const [expandedStep, setExpandedStep] = useState<number | null>(null)

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      onStepComplete?.(index)
      return next
    })
  }

  const overallProgress = items.length > 0 ? (completedSteps.size / items.length) * 100 : 0

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Overall Progress</h3>
          <span className="text-xs font-medium text-muted-foreground">
            {completedSteps.size}/{items.length} steps completed
          </span>
        </div>
        <Progress value={overallProgress} className="h-2.5" />
      </div>

      <div className="relative">
        <div className="absolute left-[19px] top-0 bottom-0 w-[2px] bg-border" />

        <div className="space-y-1">
          {items.map((item, index) => {
            const isCompleted = completedSteps.has(index)
            const isExpanded = expandedStep === index
            const level = item.level?.toLowerCase() || "intermediate"
            const dotColor = difficultyColors[level] || "border-primary bg-primary"

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08 }}
                className="relative flex gap-4"
              >
                <div className="relative z-10 flex flex-col items-center">
                  <button
                    onClick={() => toggleStep(index)}
                    className={cn(
                      "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300",
                      isCompleted
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : cn(dotColor, "text-white")
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <span className="text-xs font-bold">{index + 1}</span>
                    )}
                  </button>
                  {index < items.length - 1 && (
                    <div
                      className={cn(
                        "w-[2px] flex-1 min-h-[20px] transition-colors duration-300",
                        isCompleted ? "bg-emerald-500" : "bg-border"
                      )}
                    />
                  )}
                </div>

                <div className="flex-1 pb-4">
                  <button
                    onClick={() => setExpandedStep(isExpanded ? null : index)}
                    className="w-full text-left"
                  >
                    <Card
                      className={cn(
                        "border-0 shadow-sm transition-all duration-200 hover:shadow-md",
                        isCompleted && "opacity-70",
                        isExpanded && "ring-1 ring-primary/20 shadow-md"
                      )}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-semibold">{item.skill}</h4>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-[10px] capitalize",
                                  difficultyTextColors[level]
                                )}
                              >
                                {item.level}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {item.duration}
                              </span>
                              <span className="flex items-center gap-1">
                                <BookOpen className="h-3 w-3" />
                                {item.steps.length} steps
                              </span>
                            </div>
                          </div>
                          <motion.div
                            animate={{ rotate: isExpanded ? 90 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </motion.div>
                        </div>

                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-4 space-y-3"
                          >
                            <Separator />
                            <div className="space-y-2 pt-1">
                              {item.steps.map((step, i) => (
                                <div key={i} className="flex items-start gap-2 text-sm">
                                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary/50" />
                                  <span className="text-muted-foreground">{step}</span>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </CardContent>
                    </Card>
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
