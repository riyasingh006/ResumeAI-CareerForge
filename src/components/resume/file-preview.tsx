"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  FileText,
  File,
  CheckCircle2,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type FileStatus = "uploading" | "parsed" | "error" | "ready"

interface FilePreviewProps {
  file: File
  status: FileStatus
  onRemove: () => void
}

const STATUS_ICONS: Record<FileStatus, typeof FileText> = {
  uploading: Loader2,
  parsed: CheckCircle2,
  error: AlertCircle,
  ready: CheckCircle2,
}

const STATUS_CLASSES: Record<FileStatus, string> = {
  uploading: "text-blue-500",
  parsed: "text-emerald-500",
  error: "text-destructive",
  ready: "text-emerald-500",
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

function getFileTypeIcon(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase()
  switch (ext) {
    case "pdf":
      return FileText
    case "doc":
    case "docx":
      return FileText
    default:
      return File
  }
}

function getFileTypeLabel(fileName: string): string {
  const ext = fileName.split(".").pop()?.toUpperCase()
  return ext || "FILE"
}

const STATUS_LABELS: Record<FileStatus, string> = {
  uploading: "Uploading...",
  parsed: "Parsed",
  error: "Error",
  ready: "Ready",
}

export function FilePreview({ file, status, onRemove }: FilePreviewProps) {
  const fileTypeIcon = getFileTypeIcon(file.name)
  const StatusIcon = STATUS_ICONS[status]
  const statusClassName = STATUS_CLASSES[status]
  const statusLabel = STATUS_LABELS[status]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm"
    >
      <div className="flex-shrink-0 rounded-lg bg-primary/10 p-3">
        {React.createElement(fileTypeIcon, { className: "h-8 w-8 text-primary" })}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold">{file.name}</p>
          <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {getFileTypeLabel(file.name)}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          <span>{formatBytes(file.size)}</span>
          <span className="text-muted-foreground/40">|</span>
          <span className={cn("flex items-center gap-1", statusClassName)}>
            <StatusIcon
              className={cn(
                "h-3 w-3",
                status === "uploading" && "animate-spin"
              )}
            />
            {statusLabel}
          </span>
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={onRemove}
        className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-destructive"
      >
        <X className="h-4 w-4" />
      </Button>
    </motion.div>
  )
}
