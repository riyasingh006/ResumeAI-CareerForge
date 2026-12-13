"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { toast } from "sonner"
import { useAppStore } from "@/store"
import { getResuMateReply, ResuMateError } from "@/lib/resumate/gemini"
import { generateId } from "@/lib/utils"
import type { ResuMateMessage } from "./types"
import ResuMateLauncher from "./resumate-launcher"
import ResuMateHeader from "./resumate-header"
import ResuMateMessages from "./resumate-messages"
import ResuMateInput from "./resumate-input"

function getGreetingName(): string | undefined {
  const name = useAppStore.getState().user?.name?.trim()
  return name ? name.split(" ")[0] : undefined
}

function buildGreeting(): string {
  const firstName = getGreetingName()
  const intro = firstName ? `Hi ${firstName}! 👋` : "Hi! 👋"
  return `${intro} I'm ResuMate, your AI career assistant.\nI can help you improve your resume, check your ATS score, prepare for interviews, and plan your career.`
}

export default function ResuMateChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<ResuMateMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const openChat = () => {
    setIsOpen(true)
    if (messages.length === 0) {
      setMessages([
        {
          id: generateId(),
          role: "assistant",
          content: buildGreeting(),
          timestamp: Date.now(),
        },
      ])
    }
  }

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMinimized(false)
        setIsOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen])

  const handleSend = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    const history = messages.map((message) => ({
      role: message.role,
      content: message.content,
    }))

    setMessages((prev) => [
      ...prev,
      {
        id: generateId(),
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      },
    ])
    setIsLoading(true)

    try {
      const reply = await getResuMateReply(trimmed, history)
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: reply,
          timestamp: Date.now(),
        },
      ])
    } catch (error) {
      const message =
        error instanceof ResuMateError
          ? error.message
          : "ResuMate couldn't respond right now. Please try again."
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const hasUserMessage = messages.some((message) => message.role === "user")

  return (
    <>
      {!isOpen && <ResuMateLauncher onClick={openChat} />}

      <AnimatePresence>
        {isOpen && isMinimized && (
          <motion.div
            key="resumate-bar"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="fixed bottom-3 right-3 z-[9999] overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e14] shadow-2xl shadow-black/40 sm:bottom-6 sm:right-6"
            style={{ width: "min(320px, calc(100vw - 24px))" }}
          >
            <ResuMateHeader
              isMinimized
              onToggleMinimize={() => setIsMinimized(false)}
              onExpand={() => setIsMinimized(false)}
              onClose={() => setIsOpen(false)}
            />
          </motion.div>
        )}

        {isOpen && !isMinimized && (
          <motion.div
            key="resumate-panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            role="dialog"
            aria-label="ResuMate chat"
            className="fixed bottom-3 right-3 z-[9999] flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e14] shadow-2xl shadow-black/40 sm:bottom-6 sm:right-6"
            style={{
              width: "min(420px, calc(100vw - 24px))",
              height: "min(620px, calc(100vh - 24px))",
            }}
          >
            <ResuMateHeader
              isMinimized={false}
              onToggleMinimize={() => setIsMinimized(true)}
              onExpand={() => setIsMinimized(false)}
              onClose={() => setIsOpen(false)}
            />
            <div className="flex min-h-0 flex-1 flex-col border-t border-white/10">
              <ResuMateMessages
                messages={messages}
                isLoading={isLoading}
                showQuickActions={!hasUserMessage}
                onQuickAction={handleSend}
              />
              <ResuMateInput onSend={handleSend} isLoading={isLoading} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
