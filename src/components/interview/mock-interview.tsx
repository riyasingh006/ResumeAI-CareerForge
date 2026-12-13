"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Clock,
  SkipForward,
  ChevronLeft,
  ChevronRight,
  Send,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  MessageSquare,
  Brain,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { InterviewQuestion } from "@/types/interview"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"

interface MockInterviewProps {
  questions: InterviewQuestion[]
  onComplete: (answers: { questionId: string; answer: string; timeSpent: number }[]) => void
}

interface Answer {
  questionId: string
  answer: string
  timeSpent: number
  skipped: boolean
}

export function MockInterview({ questions, onComplete }: MockInterviewProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>(
    questions.map((q) => ({ questionId: q.id, answer: "", timeSpent: 0, skipped: true }))
  )
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [elapsedTime, setElapsedTime] = useState(0)
  const [isCompleted, setIsCompleted] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const currentQuestion = questions[currentIndex]
  const progress = ((currentIndex + 1) / questions.length) * 100

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 1)
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    startTimer()
    return () => stopTimer()
  }, [startTimer, stopTimer])

  useEffect(() => {
    setElapsedTime(answers[currentIndex]?.timeSpent || 0)
    setCurrentAnswer(answers[currentIndex]?.answer || "")
  }, [currentIndex, answers])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const saveCurrentAnswer = () => {
    const updated = [...answers]
    updated[currentIndex] = {
      ...updated[currentIndex],
      answer: currentAnswer,
      timeSpent: elapsedTime,
      skipped: currentAnswer.trim() === "",
    }
    setAnswers(updated)
    return updated
  }

  const handleNext = () => {
    const updated = saveCurrentAnswer()
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      finishInterview(updated)
    }
  }

  const handlePrevious = () => {
    saveCurrentAnswer()
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleSkip = () => {
    const updated = [...answers]
    updated[currentIndex] = {
      ...updated[currentIndex],
      answer: "",
      timeSpent: elapsedTime,
      skipped: true,
    }
    setAnswers(updated)
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      finishInterview(updated)
    }
  }

  const finishInterview = (finalAnswers?: Answer[]) => {
    stopTimer()
    setIsCompleted(true)
    const results = (finalAnswers || answers).map((a) => ({
      questionId: a.questionId,
      answer: a.answer,
      timeSpent: a.timeSpent,
    }))
    onComplete(results)
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setAnswers(questions.map((q) => ({ questionId: q.id, answer: "", timeSpent: 0, skipped: true })))
    setCurrentAnswer("")
    setElapsedTime(0)
    setIsCompleted(false)
    startTimer()
  }

  const answeredCount = answers.filter((a) => !a.skipped).length

  if (isCompleted) {
    return (
      <Card className="border-0 shadow-lg">
        <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            <CheckCircle2 className="h-16 w-16 text-emerald-500" />
          </motion.div>
          <h3 className="text-xl font-semibold">{"Mock Interview Complete!"}</h3>
          <p className="text-muted-foreground text-center max-w-md">
            {"You answered"} {answeredCount} {"out of"} {questions.length} {"questions."}
            {" "}{"Your AI feedback is being generated below."}
          </p>
          <Button variant="outline" onClick={handleRestart} className="gap-2">
            <RotateCcw className="h-4 w-4" />
            {"Start Again"}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              {"Mock Interview"}
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-mono font-medium">{formatTime(elapsedTime)}</span>
              </div>
              <Badge variant="secondary">
                {currentIndex + 1} / {questions.length}
              </Badge>
            </div>
          </div>
          <Progress value={progress} className="h-1.5 mt-2" />
        </CardHeader>
      </Card>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="border-0 shadow-md">
            <CardContent className="p-6 space-y-5">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {`Q${currentIndex + 1}`}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {({ technical: "Technical", hr: "HR", behavioral: "Behavioral", coding: "Coding", "resume-based": "Resume-based" } as Record<string, string>)[currentQuestion.category] || currentQuestion.category}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] capitalize",
                        currentQuestion.difficulty === "easy" &&
                          "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
                        currentQuestion.difficulty === "medium" &&
                          "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/20",
                        currentQuestion.difficulty === "hard" &&
                          "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20"
                      )}
                    >
                      {({ easy: "Easy", medium: "Medium", hard: "Hard" } as Record<string, string>)[currentQuestion.difficulty] || currentQuestion.difficulty}
                    </Badge>
                  </div>
                  <p className="text-base font-medium leading-relaxed">
                    {currentQuestion.question}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  {"Your Answer"}
                </label>
                <Textarea
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder={"Type your answer here... Take your time to think through your response."}
                  className="min-h-[180px] text-sm leading-relaxed resize-y"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="gap-1.5"
            >
              <ChevronLeft className="h-4 w-4" />
              {"Previous"}
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={handleSkip} className="gap-1.5 text-muted-foreground">
                <SkipForward className="h-4 w-4" />
                {"Skip"}
              </Button>
              <Button onClick={handleNext} className="gap-1.5">
                {currentIndex === questions.length - 1 ? (
                  <>
                    {"Finish"}
                    <CheckCircle2 className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    {"Next"}
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-1.5 pt-2">
        {questions.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              saveCurrentAnswer()
              setCurrentIndex(i)
            }}
            className={cn(
              "h-2.5 w-2.5 rounded-full transition-all duration-200",
              i === currentIndex
                ? "bg-primary scale-125"
                : answers[i]?.skipped
                  ? "bg-muted"
                  : "bg-primary/40"
            )}
          />
        ))}
      </div>
    </div>
  )
}
