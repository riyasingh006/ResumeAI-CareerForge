"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { RoadmapStep } from "@/lib/skill-gap/types"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

interface LearningPathProps {
  items: RoadmapStep[]
  completedIds: Set<string>
  onToggleStep: (id: string) => void
}

const statusConfig = {
  completed: {
    bg: "bg-emerald-500",
    border: "border-emerald-500",
    text: "text-emerald-500",
  },
  "in-progress": {
    bg: "bg-blue-500",
    border: "border-blue-500",
    text: "text-blue-500",
  },
  upcoming: {
    bg: "bg-muted-foreground/30",
    border: "border-muted-foreground/30",
    text: "text-muted-foreground",
  },
}

const levelColors: Record<string, string> = {
  beginner: "text-emerald-600 dark:text-emerald-400",
  intermediate: "text-yellow-600 dark:text-yellow-400",
  advanced: "text-blue-600 dark:text-blue-400",
  hard: "text-red-600 dark:text-red-400",
}

export function LearningPath({ items, completedIds, onToggleStep }: LearningPathProps) {
  const [expandedNode, setExpandedNode] = useState<number | null>(null)

  const getNodeStatus = (index: number): "completed" | "in-progress" | "upcoming" => {
    if (completedIds.has(items[index].id)) return "completed"
    if (
      index === 0 ||
      completedIds.has(items[index - 1].id)
    )
      return "in-progress"
    return "upcoming"
  }

  const toggleNode = (index: number) => {
    setExpandedNode(expandedNode === index ? null : index)
  }

  const markComplete = (index: number, e: React.MouseEvent) => {
    e.stopPropagation()
    onToggleStep(items[index].id)
  }

  const getStatusLabel = (status: "completed" | "in-progress" | "upcoming") => {
    switch (status) {
      case "completed": return "Completed"
      case "in-progress": return "In Progress"
      case "upcoming": return "Upcoming"
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold">{"Learning Path"}</h3>
        <Badge variant="secondary" className="text-[10px]">
          {completedIds.size}/{items.length} {"completed"}
        </Badge>
      </div>

      <ScrollArea className="w-full pb-4">
        <div className="flex gap-0 min-w-max">
          {items.map((item, index) => {
            const status = getNodeStatus(index)
            const config = statusConfig[status]
            const isExpanded = expandedNode === index
            const level = item.level?.toLowerCase() || "intermediate"

            return (
              <div key={item.id} className="flex items-start">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex flex-col items-center"
                >
                  <button
                    onClick={() => toggleNode(index)}
                    className="group relative"
                  >
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={cn(
                        "relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 transition-all duration-300",
                        config.border,
                        status === "completed" && config.bg,
                        status === "in-progress" && "bg-white dark:bg-gray-950 shadow-lg shadow-blue-500/10",
                        status === "upcoming" && "bg-white dark:bg-gray-950"
                      )}
                    >
                      {status === "completed" ? (
                        <CheckCircle2 className="h-6 w-6 text-white" />
                      ) : (
                        <span
                          className={cn(
                            "text-sm font-bold",
                            status === "in-progress" ? config.text : "text-muted-foreground"
                          )}
                        >
                          {index + 1}
                        </span>
                      )}
                      {status === "in-progress" && (
                        <motion.div
                          className="absolute -inset-1 rounded-2xl border-2 border-blue-500/30"
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      )}
                    </motion.div>

                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[9px] font-semibold uppercase",
                          config.text
                        )}
                      >
                        {getStatusLabel(status)}
                      </Badge>
                    </div>
                  </button>

                  <div className="mt-6 w-[180px] px-2">
                    <p className="text-xs font-semibold text-center leading-tight">
                      {item.skill}
                    </p>
                    <div className="mt-1 flex items-center justify-center gap-1 text-[10px] text-muted-foreground">
                      <Clock className="h-2.5 w-2.5" />
                      {item.duration}
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="mt-2 w-[200px]"
                      >
                        <Card className="border-0 shadow-lg">
                          <CardContent className="p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <Badge variant="outline" className={cn("text-[10px] capitalize", levelColors[level])}>
                                {item.level}
                              </Badge>
                            </div>
                            <div className="space-y-1">
                              {item.steps.slice(0, 3).map((step, i) => (
                                <p key={i} className="text-[11px] text-muted-foreground leading-tight flex items-start gap-1">
                                  <span className="mt-1 h-1 w-1 flex-shrink-0 rounded-full bg-primary/50" />
                                  {step}
                                </p>
                              ))}
                              {item.steps.length > 3 && (
                                <p className="text-[10px] text-muted-foreground">
                                  {`+${item.steps.length - 3} more steps`}
                                </p>
                              )}
                            </div>
                            {status !== "completed" && (
                              <button
                                onClick={(e) => markComplete(index, e)}
                                className="w-full rounded-md bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary transition-colors hover:bg-primary/20"
                              >
                                {"Mark Complete"}
                              </button>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {index < items.length - 1 && (
                  <div className="flex items-center pt-7 px-0">
                    <div
                      className={cn(
                        "h-[2px] w-12 transition-colors duration-300",
                        status === "completed" ? "bg-emerald-500" : "bg-border"
                      )}
                    />
                    <ArrowRight
                      className={cn(
                        "h-4 w-4 -ml-1 flex-shrink-0",
                        status === "completed" ? "text-emerald-500" : "text-border"
                      )}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  )
}
