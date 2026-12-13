"use client"

import { useEffect, useRef } from "react"
import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ResuMateMessage } from "./types"
import ResuMateQuickActions from "./resumate-quick-actions"

interface ResuMateMessagesProps {
  messages: ResuMateMessage[]
  isLoading: boolean
  showQuickActions: boolean
  onQuickAction: (prompt: string) => void
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function AssistantAvatar() {
  return (
    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-purple-500">
      <Sparkles className="h-3 w-3 text-white" />
    </div>
  )
}

export default function ResuMateMessages({
  messages,
  isLoading,
  showQuickActions,
  onQuickAction,
}: ResuMateMessagesProps) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages, isLoading, showQuickActions])

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
      {messages.map((message) => {
        const isUser = message.role === "user"
        return (
          <div
            key={message.id}
            className={cn(
              "flex items-end gap-2",
              isUser ? "justify-end" : "justify-start"
            )}
          >
            {!isUser && <AssistantAvatar />}
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                isUser
                  ? "rounded-br-md bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-md shadow-purple-600/20"
                  : "rounded-bl-md border border-white/5 bg-white/5 text-zinc-200"
              )}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              <span
                className={cn(
                  "mt-1.5 block text-[10px]",
                  isUser ? "text-white/60" : "text-zinc-500"
                )}
              >
                {formatTime(message.timestamp)}
              </span>
            </div>
          </div>
        )
      })}

      {showQuickActions && (
        <ResuMateQuickActions onSelect={onQuickAction} />
      )}

      {isLoading && (
        <div className="flex items-center gap-2" role="status" aria-live="polite">
          <AssistantAvatar />
          <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-white/5 bg-white/5 px-3.5 py-3">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400 [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400 [animation-delay:300ms]" />
          </div>
          <span className="text-xs text-zinc-500">ResuMate is thinking...</span>
        </div>
      )}

      <div ref={endRef} />
    </div>
  )
}
