"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Eye, Trash2, FileText, Inbox } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/store"
import { cn, getScoreColor, formatRelativeTime } from "@/lib/utils"
import type { ResumeHistory } from "@/types"

function scoreBadgeVariant(score: number): "success" | "info" | "warning" | "destructive" {
  if (score >= 75) return "success"
  if (score >= 60) return "info"
  if (score >= 40) return "warning"
  return "destructive"
}

function EmptyState() {

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-muted/50">
        <Inbox className="h-10 w-10 text-muted-foreground/50" />
      </div>
      <h3 className="mb-1 text-lg font-semibold">{"No analyses yet"}</h3>
      <p className="mb-6 max-w-sm text-center text-sm text-muted-foreground">
        {"Upload your first resume to get an AI-powered ATS score and detailed feedback."}
      </p>
      <Button size="sm">
        <FileText className="mr-2 h-4 w-4" />
        {"Upload Resume"}
      </Button>
    </div>
  )
}

interface RecentAnalysesProps {
  analyses?: ResumeHistory[]
  onView?: (fileName: string) => void
  onDelete?: (fileName: string) => void
}

export default function RecentAnalyses({
  analyses,
  onView,
  onDelete,
}: RecentAnalysesProps) {
  const dashboardStats = useAppStore((s) => s.dashboardStats)
  const data = analyses ?? dashboardStats.recentAnalyses

  if (data.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
      >
        <div className="border-b border-white/10 px-6 py-4">
          <h3 className="text-lg font-semibold">{"Recent Analyses"}</h3>
        </div>
        <EmptyState />
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
    >
      <div className="border-b border-white/10 px-6 py-4">
        <h3 className="text-lg font-semibold">{"Recent Analyses"}</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {"Your latest resume evaluations"}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <th className="px-6 py-3">{"File Name"}</th>
              <th className="px-6 py-3">{"Score"}</th>
              <th className="px-6 py-3">{"Date"}</th>
              <th className="px-6 py-3 text-right">{"Actions"}</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {data.map((analysis, i) => (
                <motion.tr
                  key={analysis.fileName + analysis.date}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="border-b border-white/5 transition-colors last:border-0 hover:bg-white/5"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-600/20">
                        <FileText className="h-4 w-4 text-violet-500" />
                      </div>
                      <span className="truncate text-sm font-medium max-w-[200px]">
                        {analysis.fileName}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={scoreBadgeVariant(analysis.score)}>
                      {analysis.score}%
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {formatRelativeTime(analysis.date)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onView?.(analysis.fileName)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600"
                        onClick={() => onDelete?.(analysis.fileName)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </motion.div>
  )
}
