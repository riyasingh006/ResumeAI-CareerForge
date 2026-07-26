"use client"

import {
  Briefcase,
  GraduationCap,
  Award,
  Rocket,
  Star,
  Code,
  Users,
  Target,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface TimelineMilestone {
  date: string
  title: string
  company?: string
  icon?: string
}

interface CareerTimelineProps {
  milestones: TimelineMilestone[]
}

const ICON_MAP: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  graduation: GraduationCap,
  award: Award,
  rocket: Rocket,
  star: Star,
  code: Code,
  users: Users,
  target: Target,
}

function getIcon(key?: string): LucideIcon {
  if (!key) return Briefcase
  return ICON_MAP[key.toLowerCase()] ?? Briefcase
}

export default function CareerTimeline({ milestones }: CareerTimelineProps) {
  if (milestones.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No milestones yet.
      </p>
    )
  }

  return (
    <div className="relative w-full overflow-x-auto pb-4">
      <div className="flex min-w-max items-start gap-0 px-4">
        {milestones.map((m, i) => {
          const Icon = getIcon(m.icon)
          const isLast = i === milestones.length - 1
          return (
            <div key={i} className="flex items-start">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300",
                    "border-purple-500/50 bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-purple-400 hover:scale-110 hover:border-purple-400"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {!isLast && (
                  <div className="mt-1 h-px w-24 bg-gradient-to-r from-purple-500/40 via-blue-500/30 to-transparent sm:w-32" />
                )}
              </div>
              <div className="ml-3 min-w-[140px] pt-1">
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {m.date}
                </p>
                <p className="mt-0.5 text-sm font-semibold leading-tight text-foreground">
                  {m.title}
                </p>
                {m.company && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {m.company}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
