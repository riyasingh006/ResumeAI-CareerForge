"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import { Copy, Download, Check, Pencil, Share2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

interface CoverLetterPreviewProps {
  content: string
  jobTitle: string
  company: string
  onContentChange?: (content: string) => void
}

export function CoverLetterPreview({
  content,
  jobTitle,
  company,
  onContentChange,
}: CoverLetterPreviewProps) {
  const [copied, setCopied] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editedContent, setEditedContent] = useState(content)

  const paragraphs = content.split("\n\n").filter((p) => p.trim())

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      toast.success("Cover letter copied to clipboard")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Failed to copy to clipboard")
    }
  }, [content])

  const handleDownload = useCallback(() => {
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `cover-letter-${company.toLowerCase().replace(/\s+/g, "-")}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Cover letter downloaded")
  }, [content, company])

  const handleSaveEdit = useCallback(() => {
    setIsEditing(false)
    onContentChange?.(editedContent)
    toast.success("Cover letter updated")
  }, [editedContent, onContentChange])

  const handleShare = useCallback(async () => {
    const shareData = {
      title: `Cover Letter - ${jobTitle} at ${company}`,
      text: content,
    }
    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(content)
      toast.success("Cover letter copied for sharing")
    }
  }, [content, jobTitle, company])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <div className="flex items-center justify-between px-6 py-3 border-b">
          <h3 className="font-semibold">{"Generated Cover Letter"}</h3>
          <div className="flex items-center gap-1.5">
            {isEditing ? (
              <>
                <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
                  <X className="h-3.5 w-3.5 mr-1" />
                  {"Cancel"}
                </Button>
                <Button size="sm" onClick={handleSaveEdit}>
                  <Check className="h-3.5 w-3.5 mr-1" />
                  {"Save"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => {
                    setEditedContent(content)
                    setIsEditing(true)
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleShare}
                >
                  <Share2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleDownload}
                >
                  <Download className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>

        <CardContent className="p-6">
          {isEditing ? (
            <Textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              rows={20}
              className="min-h-[400px] font-mono text-sm"
            />
          ) : (
            <div className="prose prose-sm max-w-none space-y-4">
              {paragraphs.map((paragraph, i) => (
                <p
                  key={i}
                  className="text-sm leading-relaxed text-foreground whitespace-pre-wrap"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
