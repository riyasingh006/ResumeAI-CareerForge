"use client"

import { useRef, useState } from "react"
import { ArrowUp } from "lucide-react"

interface ResuMateInputProps {
  onSend: (text: string) => void
  isLoading: boolean
}

export default function ResuMateInput({
  onSend,
  isLoading,
}: ResuMateInputProps) {
  const [value, setValue] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const submit = () => {
    const trimmed = value.trim()
    if (!trimmed || isLoading) return
    onSend(trimmed)
    setValue("")
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
    }
    textareaRef.current?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  const autoResize = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }

  return (
    <div className="shrink-0 border-t border-white/10 p-3">
      <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-colors focus-within:border-purple-400/50 focus-within:ring-1 focus-within:ring-purple-400/40">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            autoResize()
          }}
          onKeyDown={handleKeyDown}
          rows={1}
          autoFocus
          placeholder="Ask ResuMate anything..."
          aria-label="Message ResuMate"
          className="max-h-[120px] flex-1 resize-none bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!value.trim() || isLoading}
          aria-label="Send message"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-purple-500 text-white shadow-md shadow-purple-600/30 transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 disabled:opacity-40"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-2 text-center text-[10px] text-zinc-600">
        Powered by Gemini 3.6 Flash
      </p>
    </div>
  )
}
