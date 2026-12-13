"use client"

import { Sparkles } from "lucide-react"

export default function ResuMateLauncher({ onClick }: { onClick: () => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      <button
        type="button"
        onClick={onClick}
        aria-label="Open ResuMate chat"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-purple-600 to-purple-500 shadow-lg shadow-purple-600/30 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-0 active:scale-95"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full animate-pulse-glow"
        />
        <Sparkles className="relative h-6 w-6 text-white" />
      </button>
    </div>
  )
}
