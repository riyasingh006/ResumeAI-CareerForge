"use client"

import { motion } from "framer-motion"
import {
  Upload,
  BarChart3,
  FileSignature,
  Award,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { formatRelativeTime } from "@/lib/utils"

interface TimelineEntry {
  id: string
  icon: typeof Upload
  title: string
  titleParams?: Record<string, string | number>
  description: string
  descParams?: Record<string, string | number>
  time: string
  color: string
  dotColor: string
}

interface ActivityTimelineProps {
  entries?: TimelineEntry[]
}

export default function ActivityTimeline({ entries }: ActivityTimelineProps) {

  const defaultEntries: TimelineEntry[] = [
    {
      id: "1",
      icon: Upload,
      title: "Resume Uploaded",
      description: "Frontend_Developer_Resume.pdf uploaded successfully",
      time: "2h ago",
      color: "from-blue-500/20 to-cyan-500/20",
      dotColor: "bg-blue-500",
    },
    {
      id: "2",
      icon: BarChart3,
      title: "ATS Analysis Complete",
      description: "Scored 82/100 — Strong technical keywords detected",
      time: "2h ago",
      color: "from-violet-500/20 to-purple-500/20",
      dotColor: "bg-violet-500",
    },
    {
      id: "3",
      icon: FileSignature,
      title: "Cover Letter Generated",
      description: "Tailored for Google SWE position",
      time: "1d ago",
      color: "from-emerald-500/20 to-teal-500/20",
      dotColor: "bg-emerald-500",
    },
    {
      id: "4",
      icon: Award,
      title: "Badge Earned",
      description: "Achieved \"Consistent Optimizer\" badge",
      time: "3d ago",
      color: "from-amber-500/20 to-orange-500/20",
      dotColor: "bg-amber-500",
    },
    {
      id: "5",
      icon: CheckCircle2,
      title: "Profile Updated",
      description: "Added 3 new skills and updated work experience",
      time: "5d ago",
      color: "from-teal-500/20 to-green-500/20",
      dotColor: "bg-teal-500",
    },
  ]

  const items = entries ?? defaultEntries

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.55 }}
      className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
    >
      <h3 className="mb-1 text-lg font-semibold">{"Activity Timeline"}</h3>
      <p className="mb-5 text-sm text-muted-foreground">
        {"Your recent actions"}
      </p>

      <div className="relative ml-3 space-y-0">
        {items.map((entry, i) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.6 + i * 0.08 }}
            className="relative flex gap-4 pb-6 last:pb-0"
          >
            {/* Vertical line */}
            {i < items.length - 1 && (
              <div className="absolute left-[11px] top-6 h-full w-px bg-gradient-to-b from-white/20 to-transparent dark:from-white/10" />
            )}

            {/* Dot */}
            <div className="relative z-10 mt-1 shrink-0">
              <div className={cn("h-[22px] w-[22px] rounded-full border-2 border-background", entry.dotColor)} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{entry.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground truncate">
                    {entry.description}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {entry.time}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
