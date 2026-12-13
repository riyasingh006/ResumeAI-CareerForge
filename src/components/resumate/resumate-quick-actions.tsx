"use client"

import { Compass, Mic, Target, Wand2 } from "lucide-react"
import type { ResuMateQuickAction } from "./types"

const QUICK_ACTIONS: ResuMateQuickAction[] = [
  {
    title: "Improve My Resume",
    description: "Get AI-powered suggestions",
    icon: Wand2,
    prompt: "Can you help me improve my resume?",
  },
  {
    title: "Check ATS Score",
    description: "Analyze resume compatibility",
    icon: Target,
    prompt: "How can I improve my ATS score?",
  },
  {
    title: "Interview Prep",
    description: "Practice interview questions",
    icon: Mic,
    prompt: "Help me prepare for an upcoming interview",
  },
  {
    title: "Career Guidance",
    description: "Get personalized career advice",
    icon: Compass,
    prompt: "I'd like some career guidance",
  },
]

export default function ResuMateQuickActions({
  onSelect,
}: {
  onSelect: (prompt: string) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {QUICK_ACTIONS.map((action) => (
        <button
          key={action.title}
          type="button"
          onClick={() => onSelect(action.prompt)}
          className="group flex flex-col items-start gap-2 rounded-xl border border-white/5 bg-white/5 p-3 text-left transition-all duration-200 hover:border-purple-400/30 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600/25 to-purple-500/25 text-purple-300 transition-transform duration-200 group-hover:scale-105">
            <action.icon className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-xs font-semibold text-zinc-100">
              {action.title}
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">
              {action.description}
            </span>
          </span>
        </button>
      ))}
    </div>
  )
}
