import type { LucideIcon } from "lucide-react"

export type ResuMateRole = "user" | "assistant"

export interface ResuMateMessage {
  id: string
  role: ResuMateRole
  content: string
  timestamp: number
}

export interface ResuMateQuickAction {
  title: string
  description: string
  icon: LucideIcon
  prompt: string
}
