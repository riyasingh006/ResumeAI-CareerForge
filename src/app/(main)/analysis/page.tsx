"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  Download,
  Target,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  BarChart3,
  Loader2,
  RotateCcw,
} from "lucide-react"
import { useAppStore } from "@/store"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CircularScore } from "@/components/analysis/circular-score"
import { CategoryScores } from "@/components/analysis/category-scores"
import { AIAnalysisPanel } from "@/components/analysis/ai-analysis-panel"
import { JobMatchPanel } from "@/components/analysis/job-match-panel"

type ReportStatus = "idle" | "loading" | "not-found" | "unanalyzed" | "error"

interface FetchedReport {
  atsScore: import("@/types").ATSScore
  currentResume: import("@/types").ResumeData
  jobMatch: import("@/types").JobMatch | null
}

function StatusState({
  icon,
  title,
  message,
  children,
}: {
  icon: React.ReactNode
  title: string
  message: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center space-y-4"
      >
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          {icon}
        </div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-muted-foreground max-w-md">{message}</p>
        {children}
      </motion.div>
    </div>
  )
}

function LoadingReportState() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">{"Loading report..."}</p>
    </div>
  )
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={<LoadingReportState />}>
      <AnalysisPageContent />
    </Suspense>
  )
}

function AnalysisPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const resumeId = searchParams.get("resumeId")

  const setCurrentResume = useAppStore((s) => s.setCurrentResume)
  const setATSScore = useAppStore((s) => s.setATSScore)
  const setJobMatch = useAppStore((s) => s.setJobMatch)
  const storedAtsScore = useAppStore((s) => s.atsScore)
  const storedResume = useAppStore((s) => s.currentResume)
  const storedJobMatch = useAppStore((s) => s.jobMatch)

  const [fetched, setFetched] = useState<FetchedReport | null>(null)
  const [status, setStatus] = useState<ReportStatus>("idle")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!resumeId) {
      setStatus("idle")
      setFetched(null)
      return
    }
    let cancelled = false
    setStatus("loading")
    fetch(`/api/resumes/${encodeURIComponent(resumeId)}/analysis/latest`)
      .then(async (res) => {
        if (!cancelled && res.ok) {
          const json = await res.json()
          if (json?.data?.atsScore && json?.data?.resume) {
            if (!cancelled) {
              setFetched({
                atsScore: json.data.atsScore,
                currentResume: json.data.resume,
                jobMatch: json.data.jobMatch ?? null,
              })
              setCurrentResume(json.data.resume)
              setATSScore(json.data.atsScore)
              if (json.data.jobMatch) {
                setJobMatch(json.data.jobMatch)
              }
              setStatus("idle")
            }
            return
          }
        }
        if (cancelled) return
        let errorMessage = ""
        try {
          errorMessage = String((await res.json())?.error ?? "")
        } catch {
          // ignore body parse issues
        }
        if (res.status === 404) {
          setStatus(errorMessage.includes("No analysis") ? "unanalyzed" : "not-found")
        } else {
          setStatus("error")
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("error")
      })
    return () => {
      cancelled = true
    }
  }, [resumeId, reloadKey, setCurrentResume, setATSScore, setJobMatch])

  // Store data matching the URL resume lets us render instantly while the
  // server fetch reconciles in the background.
  const storeMatchesUrl =
    !!resumeId &&
    !!storedAtsScore &&
    !!storedResume &&
    storedResume.id === resumeId

  const atsScore = fetched?.atsScore ?? storedAtsScore
  const currentResume = fetched?.currentResume ?? storedResume
  const jobMatch = fetched?.jobMatch ?? storedJobMatch

  if (status === "loading" && !storeMatchesUrl) {
    return <LoadingReportState />
  }
  if (status === "not-found") {
    return (
      <StatusState
        icon={<AlertTriangle className="h-10 w-10 text-muted-foreground" />}
        title="Report Not Found"
        message="This resume does not exist or does not belong to your account."
      >
        <Button onClick={() => router.push("/dashboard")} className="mt-4">
          <ArrowLeft className="h-4 w-4" />
          {"Back to Dashboard"}
        </Button>
      </StatusState>
    )
  }
  if (status === "unanalyzed") {
    return (
      <StatusState
        icon={<AlertTriangle className="h-10 w-10 text-muted-foreground" />}
        title="No Analysis Yet"
        message="This resume has not been analyzed yet. Run an analysis to generate its report."
      >
        <Button onClick={() => router.push("/upload")} className="mt-4">
          <Sparkles className="h-4 w-4" />
          {"Analyze a Resume"}
        </Button>
      </StatusState>
    )
  }
  if (status === "error") {
    return (
      <StatusState
        icon={<AlertTriangle className="h-10 w-10 text-destructive" />}
        title="Could Not Load Report"
        message="Something went wrong while loading this analysis. Please try again."
      >
        <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)} className="mt-4">
          <RotateCcw className="h-4 w-4" />
          {"Retry"}
        </Button>
      </StatusState>
    )
  }

  if (!atsScore || !currentResume) {
    return (
      <StatusState
        icon={<AlertTriangle className="h-10 w-10 text-muted-foreground" />}
        title="No Analysis Found"
        message="Upload and analyze a resume first to see your ATS score and detailed analysis."
      >
        <Button onClick={() => router.push("/upload")} className="mt-4">
          <ArrowLeft className="h-4 w-4" />
          {"Go to Upload"}
        </Button>
      </StatusState>
    )
  }

  const handleDownloadReport = () => {
    const lines: string[] = []
    lines.push("=".repeat(60))
    lines.push("RESUME ANALYSIS REPORT")
    lines.push("=".repeat(60))
    lines.push("")
    lines.push(`${"Resume:"} ${currentResume.fileName}`)
    lines.push(`${"Date:"} ${new Date(new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }))}`)
    lines.push("")
    lines.push("-".repeat(60))
    lines.push("OVERALL ATS SCORE")
    lines.push("-".repeat(60))
    lines.push(`Score: ${atsScore.overall}/100`)
    lines.push("")
    lines.push("-".repeat(60))
    lines.push("CATEGORY SCORES")
    lines.push("-".repeat(60))
    atsScore.categories.forEach((cat) => {
      lines.push(`${cat.name}: ${cat.score}/100 (Weight: ${cat.weight}%)`)
      lines.push(`  ${"Feedback:"} ${cat.feedback}`)
    })
    lines.push("")
    lines.push("-".repeat(60))
    lines.push("AI ANALYSIS")
    lines.push("-".repeat(60))
    lines.push("")
    lines.push(`${"Strengths:"}`)
    atsScore.aiAnalysis.strengths.forEach((s) => lines.push(`  + ${s}`))
    lines.push("")
    lines.push(`${"Weaknesses:"}`)
    atsScore.aiAnalysis.weaknesses.forEach((w) => lines.push(`  - ${w}`))
    lines.push("")
    lines.push(`${"Suggestions:"}`)
    atsScore.suggestions.forEach((s) => lines.push(`  * ${s}`))
    lines.push("")
    lines.push(`${"Salary Estimate:"} ${atsScore.aiAnalysis.salaryEstimate}`)
    lines.push(`${"Resume Ranking:"} ${atsScore.aiAnalysis.resumeRanking}`)
    lines.push(`${"Interview Readiness:"} ${atsScore.aiAnalysis.interviewReadinessScore}/100`)
    lines.push(`${"Hiring Probability:"} ${atsScore.aiAnalysis.hiringProbability}/100`)
    lines.push("")
    lines.push("=".repeat(60))
    lines.push("Generated by AI Resume Analyzer")
    lines.push("=".repeat(60))

    const blob = new Blob([lines.join("\n")], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `resume-analysis-${currentResume.fileName.replace(/\.[^.]+$/, "")}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="space-y-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              <h1 className="text-3xl font-bold tracking-tight">
                {"Analysis Results"}
              </h1>
            </div>
            <p className="text-muted-foreground">
              {`Resume: ${currentResume.fileName}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => router.push("/upload")}
            >
              <ArrowLeft className="h-4 w-4" />
              {"New Upload"}
            </Button>
            <Button onClick={handleDownloadReport}>
              <Download className="h-4 w-4" />
              {"Download Report"}
            </Button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20 overflow-hidden">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    {"Overall ATS Score"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center pb-6">
                  <CircularScore
                    score={atsScore.overall}
                    label={"ATS Score"}
                    size={200}
                    strokeWidth={14}
                  />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                    {"Key Metrics"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-background/50 p-3 text-center">
                      <p className="text-2xl font-bold text-primary">
                        {atsScore.aiAnalysis.interviewReadinessScore}
                      </p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                        {"Interview Ready"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-background/50 p-3 text-center">
                      <p className="text-2xl font-bold text-primary">
                        {atsScore.aiAnalysis.hiringProbability}%
                      </p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                        {"Hire Probability"}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-background/50 p-3">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {"Estimated Salary Range"}
                    </p>
                    <p className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                      {atsScore.aiAnalysis.salaryEstimate}
                    </p>
                  </div>
                  {atsScore.missingKeywords.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                        {"Missing Keywords"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {atsScore.missingKeywords.slice(0, 8).map((kw) => (
                          <Badge
                            key={kw}
                            variant="destructive"
                            className="text-[10px]"
                          >
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {atsScore.missingSkills.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                        {"Missing Skills"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {atsScore.missingSkills.slice(0, 6).map((skill) => (
                          <Badge
                            key={skill}
                            variant="warning"
                            className="text-[10px]"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
                <CardContent className="p-6">
                  <CategoryScores categories={atsScore.categories} />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
                <CardContent className="p-6">
                  <AIAnalysisPanel analysis={atsScore.aiAnalysis} />
                </CardContent>
              </Card>
            </motion.div>

            {jobMatch && (
              <>
                <Separator />
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
                    <CardContent className="p-6">
                      <ScrollArea className="max-h-[800px]">
                        <JobMatchPanel match={jobMatch} />
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </motion.div>
              </>
            )}

            {atsScore.suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="border-0 shadow-lg bg-gradient-to-br from-primary/5 to-muted/20">
                  <CardContent className="p-6 space-y-4">
                    <h3 className="flex items-center gap-2 text-lg font-semibold">
                      <Target className="h-5 w-5 text-primary" />
                      {"Quick Improvements"}
                    </h3>
                    <ul className="space-y-3">
                      {atsScore.suggestions.map((suggestion, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.7 + i * 0.05 }}
                          className="flex items-start gap-3 rounded-lg bg-background/50 p-3"
                        >
                          <div
                            className={cn(
                              "flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
                              i === 0
                                ? "bg-red-500"
                                : i === 1
                                  ? "bg-orange-500"
                                  : "bg-yellow-500"
                            )}
                          >
                            {i + 1}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {suggestion}
                          </p>
                        </motion.li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
