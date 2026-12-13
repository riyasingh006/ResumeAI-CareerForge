"use client"

import { ChevronDown, Minus, Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface ResuMateHeaderProps {
  isMinimized: boolean
  onToggleMinimize: () => void
  onExpand: () => void
  onClose: () => void
}

const headerButtonClass =
  "flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"

export default function ResuMateHeader({
  isMinimized,
  onToggleMinimize,
  onExpand,
  onClose,
}: ResuMateHeaderProps) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 bg-gradient-to-r from-violet-950/80 via-[#16131f] to-[#131019] px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-purple-500 shadow-md shadow-purple-600/30">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            ResuMate
          </p>
          {!isMinimized && (
            <p className="truncate text-[11px] text-zinc-400">
              AI Career Assistant
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {!isMinimized && (
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Online
          </span>
        )}
        <button
          type="button"
          onClick={isMinimized ? onExpand : onToggleMinimize}
          aria-label={
            isMinimized ? "Expand ResuMate chat" : "Minimize ResuMate chat"
          }
          className={cn(headerButtonClass)}
        >
          {isMinimized ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <Minus className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close ResuMate chat"
          className={cn(headerButtonClass)}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
