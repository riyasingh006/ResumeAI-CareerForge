"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ChevronDown,
  ThumbsUp,
  ThumbsDown,
  Bookmark,
  BookmarkCheck,
  Lightbulb,
  Code,
  User,
  Brain,
  FileText,
  MessageSquare,
  Mic,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { InterviewQuestion } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface QuestionCardProps {
  question: InterviewQuestion
  index: number
  onFeedback?: (id: string, helpful: boolean) => void
  onBookmark?: (id: string) => void
  bookmarked?: boolean
}

export function QuestionCard({
  question,
  index,
  onFeedback,
  onBookmark,
  bookmarked = false,
}: QuestionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [feedback, setFeedback] = useState<"helpful" | "not-helpful" | null>(null)

  const handleFeedback = (helpful: boolean) => {
    setFeedback(helpful ? "helpful" : "not-helpful")
    onFeedback?.(question.id, helpful)
  }

  const categoryConfig: Record<
    InterviewQuestion["category"],
    { label: string; icon: React.ReactNode; color: string }
  > = {
    technical: {
      label: "Technical",
      icon: <Code className="h-3.5 w-3.5" />,
      color: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/20",
    },
    hr: {
      label: "HR",
      icon: <User className="h-3.5 w-3.5" />,
      color: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/20",
    },
    behavioral: {
      label: "Behavioral",
      icon: <Brain className="h-3.5 w-3.5" />,
      color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    },
    coding: {
      label: "Coding",
      icon: <Code className="h-3.5 w-3.5" />,
      color: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20",
    },
    "resume-based": {
      label: "Resume-based",
      icon: <FileText className="h-3.5 w-3.5" />,
      color: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/20",
    },
  }

  const difficultyConfig: Record<
    InterviewQuestion["difficulty"],
    { label: string; color: string }
  > = {
    easy: {
      label: "Easy",
      color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    },
    medium: {
      label: "Medium",
      color: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
    },
    hard: {
      label: "Hard",
      color: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20",
    },
  }

  const cat = categoryConfig[question.category]
  const diff = difficultyConfig[question.difficulty]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Card
        className={cn(
          "border-0 shadow-md transition-all duration-200 hover:shadow-lg",
          isExpanded && "ring-1 ring-primary/20"
        )}
      >
        <CardContent className="p-0">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex w-full items-start gap-4 p-5 text-left"
          >
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {index + 1}
            </div>
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={cn("text-[10px] font-medium", cat.color)}>
                  <span className="flex items-center gap-1">
                    {cat.icon}
                    {cat.label}
                  </span>
                </Badge>
                <Badge variant="outline" className={cn("text-[10px] font-medium", diff.color)}>
                  {diff.label}
                </Badge>
              </div>
              <p className="text-sm font-medium leading-relaxed text-foreground">
                {question.question}
              </p>
            </div>
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 mt-1"
            >
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            </motion.div>
          </button>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="border-t px-5 pb-5 pt-4 space-y-4">
                  <div className="rounded-lg bg-muted/50 p-4">
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {"Answer"}
                    </h4>
                    <p className="text-sm leading-relaxed text-foreground/80">
                      {question.answer}
                    </p>
                  </div>

                  {question.tips.length > 0 && (
                    <div className="rounded-lg bg-amber-500/5 border border-amber-500/10 p-4">
                      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        <Lightbulb className="h-3.5 w-3.5" />
                        {"Tips"}
                      </h4>
                      <ul className="space-y-1.5">
                        {question.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-foreground/70">
                            <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{"Was this helpful?"}</span>
                      <Button
                        variant={feedback === "helpful" ? "default" : "outline"}
                        size="sm"
                        className="h-8 gap-1.5 px-3"
                        onClick={() => handleFeedback(true)}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        {"Yes"}
                      </Button>
                      <Button
                        variant={feedback === "not-helpful" ? "default" : "outline"}
                        size="sm"
                        className="h-8 gap-1.5 px-3"
                        onClick={() => handleFeedback(false)}
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                        {"No"}
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 gap-1.5 px-3"
                      onClick={() => onBookmark?.(question.id)}
                    >
                      {bookmarked ? (
                        <BookmarkCheck className="h-4 w-4 text-primary" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                      {bookmarked ? "Saved" : "Save"}
                    </Button>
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
