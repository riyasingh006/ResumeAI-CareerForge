"use client"

import { useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { motion, AnimatePresence } from "framer-motion"
import {
  Upload,
  FileText,
  File,
  AlertCircle,
  CheckCircle2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

interface DropzoneProps {
  onFileSelect: (file: File) => void
  isUploading: boolean
  uploadProgress: number
  error: string | null
  acceptedTypes?: string[]
  maxSize?: number
}

const ACCEPTED_EXTENSIONS: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "text/plain": [".txt"],
}

const FILE_TYPE_ICONS: Record<string, typeof FileText> = {
  pdf: FileText,
  doc: File,
  docx: FileText,
  txt: File,
}

export function Dropzone({
  onFileSelect,
  isUploading,
  uploadProgress,
  error,
  maxSize = 10 * 1024 * 1024,
}: DropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0])
      }
    },
    [onFileSelect]
  )

  const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject } =
    useDropzone({
      onDrop,
      accept: ACCEPTED_EXTENSIONS,
      maxSize,
      multiple: false,
      disabled: isUploading,
    })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div
        {...getRootProps()}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 transition-all duration-300 cursor-pointer",
          "bg-gradient-to-br from-muted/30 to-muted/10",
          isDragActive && isDragAccept && "border-primary bg-primary/5 scale-[1.02]",
          isDragReject && "border-destructive bg-destructive/5",
          error && "border-destructive",
          isUploading && "pointer-events-none opacity-60",
          !isDragActive &&
            !error &&
            "border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5"
        )}
      >
        <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {isUploading ? (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center gap-4 w-full max-w-sm"
            >
              <div className="relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="h-14 w-14 rounded-full border-4 border-primary/20 border-t-primary"
                />
                <CheckCircle2 className="absolute inset-0 m-auto h-6 w-6 text-primary" />
              </div>
              <div className="w-full space-y-2">
                <p className="text-sm font-medium text-center">
                  {`Uploading... ${Math.round(uploadProgress)}%`}
                </p>
                <Progress value={uploadProgress} className="h-2.5" />
              </div>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="rounded-full bg-destructive/10 p-4">
                <AlertCircle className="h-10 w-10 text-destructive" />
              </div>
              <p className="text-sm font-medium text-destructive text-center max-w-xs">
                {error}
              </p>
            </motion.div>
          ) : isDragActive ? (
            <motion.div
              key="drag-active"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="rounded-full bg-primary/10 p-4"
              >
                <Upload className="h-10 w-10 text-primary" />
              </motion.div>
              <p className="text-lg font-semibold text-primary">
                {"Drop your resume here"}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="rounded-full bg-gradient-to-br from-primary/10 to-primary/5 p-5">
                <Upload className="h-10 w-10 text-primary/70" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-lg font-semibold">
                  {isDragAccept
                    ? "Drop to upload"
                    : "Drag & drop your resume"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {"or"}{" "}
                  <span className="font-medium text-primary hover:underline">
                    {"browse files"}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                {(["PDF", "DOC", "DOCX", "TXT"] as const).map((type) => (
                  <div
                    key={type}
                    className="flex items-center gap-1 rounded-md border px-2 py-1"
                  >
                    {(() => {
                      const Icon = FILE_TYPE_ICONS[type.toLowerCase()] || File
                      return <Icon className="h-3 w-3" />
                    })()}
                    <span>{type}</span>
                  </div>
                ))}
                <span className="text-muted-foreground/60">Max 10MB</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
