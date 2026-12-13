"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { AnimatePresence } from "framer-motion"
import {
  Sparkles,
  ArrowRight,
  Briefcase,
  FileText,
  Loader2,
  Zap,
} from "lucide-react"
import { useAppStore } from "@/store"
import { parseResume } from "@/lib/parsers/resume-parser"
import { calculateATSScore } from "@/lib/scoring/ats-engine"
import { XP_REWARDS } from "@/lib/xp"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Dropzone } from "@/components/resume/dropzone"
import { FilePreview } from "@/components/resume/file-preview"
import type { ResumeData } from "@/types"

export default function UploadPage() {
  const router = useRouter()
  const {
    setCurrentResume,
    setATSScore,
    setJobMatch,
    setIsAnalyzing,
    setIsUploading,
    isAnalyzing,
    isUploading,
    addResume,
    recordActivity,
    addXP,
    resumes,
    atsScore: existingAtsScore,
  } = useAppStore()

  const [file, setFile] = useState<File | null>(null)
  const [rawText, setRawText] = useState("")
  const [jobDescription, setJobDescription] = useState("")
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [fileStatus, setFileStatus] = useState<
    "uploading" | "parsed" | "error" | "ready"
  >("ready")

  const handleFileSelect = useCallback(
    async (selectedFile: File) => {
      setError(null)
      setFile(selectedFile)
      setFileStatus("uploading")
      setIsUploading(true)
      setUploadProgress(0)

      try {
        const text = await readFileAsText(selectedFile, (progress) => {
          setUploadProgress(progress)
        })
        setRawText(text)
        setFileStatus("parsed")
      } catch {
        setError("Failed to read file. Please try another file.")
        setFileStatus("error")
      } finally {
        setIsUploading(false)
      }
    },
    [setIsUploading]
  )

  const handleRemoveFile = useCallback(() => {
    setFile(null)
    setRawText("")
    setError(null)
    setFileStatus("ready")
    setUploadProgress(0)
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (!file || !rawText) return

    setIsAnalyzing(true)
    setError(null)

    try {
      const parsed: ResumeData = parseResume(rawText, file.name)
      setCurrentResume(parsed)
      addResume(parsed)

      const isFirstResume = resumes.length === 0
      recordActivity("upload")

      const clientScore = await calculateATSScore(
        parsed,
        jobDescription || undefined
      )
      setATSScore(clientScore)
      recordActivity("analysis")

      let enrichedScore = clientScore
      let enrichedMatch: import("@/types").JobMatch | undefined

      if (jobDescription) {
        try {
          const { matchJobDescription } = await import("@/lib/ats")
          enrichedMatch = matchJobDescription(parsed, jobDescription)
        } catch {
          enrichedMatch = undefined
        }
      }

      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 15000)
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeText: rawText,
            jobDescription: jobDescription || undefined,
          }),
          signal: controller.signal,
        })
        clearTimeout(timeout)
        if (res.ok) {
          const data = await res.json()
          if (data?.data?.atsScore) enrichedScore = data.data.atsScore
          if (data?.data?.jobMatch) enrichedMatch = data.data.jobMatch
        }
      } catch {
        enrichedScore = clientScore
      }

      setATSScore(enrichedScore)
      if (jobDescription && enrichedMatch) {
        setJobMatch(enrichedMatch)
      }

      try {
        const res = await fetch("/api/resumes/save-analysis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resume: parsed,
            atsScore: enrichedScore,
            jobMatch: enrichedMatch ?? null,
          }),
        })
        if (!res.ok) {
          console.warn("[upload] Failed to persist analysis:", res.status)
        }
      } catch {
        // Persistence is best-effort; the in-session report still works from the store.
      }

      void fetch("/api/analytics/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: enrichedScore.overall,
          sections: (enrichedScore.categories ?? []).map((c) => ({
            name: c.name,
            value: Math.round(c.score),
          })),
          resumeId: parsed.id,
          fileName: file.name,
        }),
      }).catch(() => undefined)

      if (isFirstResume) {
        addXP(XP_REWARDS.first_resume)
      }
      if (enrichedScore.overall > 90 && !existingAtsScore) {
        addXP(XP_REWARDS.first_ats_above_90)
      }
      if (enrichedScore.overall > 80) {
        recordActivity("analysis", XP_REWARDS.analysis_high_score)
      }

      router.push(`/analysis?resumeId=${encodeURIComponent(parsed.id)}`)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Analysis failed. Please try again."
      )
    } finally {
      setIsAnalyzing(false)
    }
  }, [
    file,
    rawText,
    jobDescription,
    setCurrentResume,
    setATSScore,
    setJobMatch,
    setIsAnalyzing,
    addResume,
    recordActivity,
    addXP,
    resumes,
    existingAtsScore,
    router,
  ])

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary/10 p-2">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              {"Upload Resume"}
            </h1>
          </div>
          <p className="text-muted-foreground">
            {"Upload your resume and get an instant ATS score with AI-powered analysis and improvement suggestions."}
          </p>
        </div>

        <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-card to-card/50">
          <CardContent className="p-0">
            <div className="p-6">
              <Dropzone
                onFileSelect={handleFileSelect}
                isUploading={isUploading}
                uploadProgress={uploadProgress}
                error={error}
              />
            </div>

            <AnimatePresence>
              {file && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-6 pb-4"
                >
                  <FilePreview
                    file={file}
                    status={fileStatus}
                    onRemove={handleRemoveFile}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-card/50">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Briefcase className="h-5 w-5 text-primary" />
              {"Job Description"}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {"(Optional)"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Label htmlFor="job-description" className="text-sm text-muted-foreground">
                {"Paste the job description to get a targeted match analysis and keyword comparison."}
              </Label>
              <Textarea
                id="job-description"
                placeholder={"Paste the job description here... (e.g., Looking for a Software Engineer with 3+ years of experience in React, Node.js, and AWS...)"}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="min-h-[140px] resize-none border-muted bg-background/50"
              />
              {jobDescription && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-muted-foreground"
                >
                  {`${jobDescription.split(/\s+/).filter(Boolean).length} words detected — we'll match your resume against this role.`}
                </motion.p>
              )}
            </div>
          </CardContent>
        </Card>

        <Separator />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            onClick={handleAnalyze}
            disabled={!file || !rawText || isAnalyzing}
            size="lg"
            className="w-full h-14 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-primary/80 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {"Analyzing Resume..."}
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                {"Analyze Resume"}
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </Button>
          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 text-center text-sm text-destructive"
            >
              {error}
            </motion.p>
          )}
        </motion.div>

        <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span>{"PDF, DOC, DOCX, TXT"}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>{"Max 10MB"}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>{"100% Private"}</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

function readFileAsText(
  file: File,
  onProgress: (progress: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress((event.loaded / event.total) * 100)
      }
    }

    reader.onload = (event) => {
      const result = event.target?.result
      if (typeof result === "string") {
        onProgress(100)
        resolve(result)
      } else {
        reject(new Error("Failed to read file as text"))
      }
    }

    reader.onerror = () => reject(new Error("File read error"))
    reader.readAsText(file)
  })
}
