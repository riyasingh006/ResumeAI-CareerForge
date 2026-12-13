"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { ResumeData } from "@/types"
import { useAppStore } from "@/store"

interface ResumeUploadSectionProps {
  onUploaded?: (resume: ResumeData) => void
}

export function ResumeUploadSection({ onUploaded }: ResumeUploadSectionProps) {
  const addResume = useAppStore((s) => s.addResume)
  const setCurrentResume = useAppStore((s) => s.setCurrentResume)

  const [dragOver, setDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadedResume, setUploadedResume] = useState<ResumeData | null>(null)

  const uploadResumeFile = useCallback(async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase()
    if (!ext || !["pdf", "docx", "doc", "txt"].includes(ext)) {
      setError("Unsupported file format. Please upload PDF, DOCX, DOC, or TXT.")
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size exceeds the 10MB limit.")
      return
    }

    setIsUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", { method: "POST", body: formData })
      const payload = await response.json().catch(() => null)

      if (!response.ok || !payload?.success || !payload?.data?.resume) {
        const message =
          payload && typeof payload.error === "string"
            ? payload.error
            : "Failed to parse resume. Please try again."
        setError(message)
        return
      }

      const resume = payload.data.resume as ResumeData
      addResume(resume)
      setCurrentResume(resume)
      setUploadedResume(resume)
      onUploaded?.(resume)
    } catch {
      setError("Failed to upload resume. Please check your connection and try again.")
    } finally {
      setIsUploading(false)
    }
  }, [addResume, setCurrentResume, onUploaded])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) uploadResumeFile(file)
  }, [uploadResumeFile])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadResumeFile(file)
    e.target.value = ""
  }, [uploadResumeFile])

  const handleDismiss = useCallback(() => {
    setUploadedResume(null)
    setError(null)
  }, [])

  if (uploadedResume) {
    const skillNames = uploadedResume.skills.flatMap((s) => s.skills.map((sk) => sk.name))
    const experienceCount =
      (uploadedResume.experience?.length ?? 0) + (uploadedResume.internships?.length ?? 0)
    return (
      <Card className="border-0 shadow-sm bg-gradient-to-br from-emerald-500/5 to-muted/20">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <span className="text-sm font-medium">Resume Ready</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleDismiss} className="h-7 gap-1 text-xs">
              <X className="h-3 w-3" />
              Dismiss
            </Button>
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <FileText className="h-3 w-3 shrink-0" />
            <span className="truncate">{uploadedResume.fileName}</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-2 rounded bg-background/50">
              <span className="font-semibold text-foreground">{skillNames.length}</span>
              <span className="text-muted-foreground ml-1">Skills</span>
            </div>
            <div className="p-2 rounded bg-background/50">
              <span className="font-semibold text-foreground">{uploadedResume.projects.length}</span>
              <span className="text-muted-foreground ml-1">Projects</span>
            </div>
            <div className="p-2 rounded bg-background/50">
              <span className="font-semibold text-foreground">{experienceCount}</span>
              <span className="text-muted-foreground ml-1">Experiences</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {skillNames.slice(0, 8).map((s) => (
              <span key={s} className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-medium">
                {s}
              </span>
            ))}
            {skillNames.length > 8 && (
              <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-[10px]">
                +{skillNames.length - 8} more
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => { if (!isUploading) document.getElementById("resume-upload-input")?.click() }}
        className={cn(
          "relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all",
          dragOver ? "border-primary bg-primary/5 scale-[1.02]" : "border-border hover:border-primary/30 hover:bg-muted/30",
          isUploading && "pointer-events-none opacity-80"
        )}
      >
        <input
          id="resume-upload-input"
          type="file"
          accept=".pdf,.docx,.doc,.txt"
          className="hidden"
          onChange={handleFileSelect}
          disabled={isUploading}
        />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-10 w-10 mx-auto text-primary animate-spin" />
              <p className="text-sm font-medium">Parsing your resume...</p>
              <p className="text-xs text-muted-foreground">Extracting skills, projects, and experience</p>
            </>
          ) : (
            <>
              <Upload className="h-10 w-10 mx-auto text-muted-foreground" />
              <p className="text-sm font-medium">Upload your resume</p>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                Drag & drop or click to browse. Supports PDF, DOCX, DOC, TXT
              </p>
              <Button variant="secondary" size="sm" className="pointer-events-none">
                Select File
              </Button>
            </>
          )}
        </motion.div>
      </div>
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 flex items-center gap-1.5 text-xs text-red-500"
        >
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </motion.div>
      )}
    </div>
  )
}
