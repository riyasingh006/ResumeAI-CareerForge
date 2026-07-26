"use client"

import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus, Search, Sparkles, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export interface SkillEntry {
  name: string
  proficiency: "beginner" | "intermediate" | "advanced" | "expert"
}

const PROFICIENCY_OPTIONS: { value: SkillEntry["proficiency"]; label: string; color: string }[] = [
  { value: "beginner", label: "Beginner", color: "bg-red-500/15 text-red-700 dark:text-red-400" },
  { value: "intermediate", label: "Intermediate", color: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400" },
  { value: "advanced", label: "Advanced", color: "bg-blue-500/15 text-blue-700 dark:text-blue-400" },
  { value: "expert", label: "Expert", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" },
]

const SUGGESTED_SKILLS = [
  "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Python",
  "Java", "Go", "Rust", "SQL", "MongoDB", "Redis", "AWS", "Docker",
  "Kubernetes", "GraphQL", "REST APIs", "Git", "CI/CD", "Machine Learning",
  "Data Structures", "Algorithms", "System Design", "DevOps", "Linux",
  "PostgreSQL", "DynamoDB", "Kafka", "RabbitMQ", "Elasticsearch",
]

interface SkillInputProps {
  skills: SkillEntry[]
  onChange: (skills: SkillEntry[]) => void
}

export function SkillInput({ skills, onChange }: SkillInputProps) {
  const [search, setSearch] = useState("")
  const [isFocused, setIsFocused] = useState(false)

  const addSkill = useCallback(
    (name: string) => {
      const trimmed = name.trim()
      if (trimmed && !skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
        onChange([...skills, { name: trimmed, proficiency: "intermediate" }])
      }
      setSearch("")
    },
    [skills, onChange]
  )

  const removeSkill = useCallback(
    (name: string) => {
      onChange(skills.filter((s) => s.name !== name))
    },
    [skills, onChange]
  )

  const updateProficiency = useCallback(
    (name: string, proficiency: SkillEntry["proficiency"]) => {
      onChange(skills.map((s) => (s.name === name ? { ...s, proficiency } : s)))
    },
    [skills, onChange]
  )

  const filteredSuggestions = SUGGESTED_SKILLS.filter(
    (s) =>
      s.toLowerCase().includes(search.toLowerCase()) &&
      !skills.some((sk) => sk.name.toLowerCase() === s.toLowerCase())
  ).slice(0, 10)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && search.trim()) {
      e.preventDefault()
      addSkill(search)
    }
    if (e.key === "Backspace" && !search && skills.length > 0) {
      removeSkill(skills[skills.length - 1].name)
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <div
          className={cn(
            "flex min-h-[48px] flex-wrap items-center gap-2 rounded-lg border bg-background px-3 py-2 transition-all",
            isFocused ? "ring-2 ring-primary/20 border-primary/40" : "border-input"
          )}
        >
          {skills.map((skill) => {
            const prof = PROFICIENCY_OPTIONS.find((p) => p.value === skill.proficiency)
            return (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                layout
              >
                <Badge
                  variant="secondary"
                  className="gap-1.5 py-1 pl-2.5 pr-1 text-xs font-medium"
                >
                  {skill.name}
                  <span
                    className={cn(
                      "rounded px-1 py-0.5 text-[9px] font-semibold uppercase",
                      prof?.color
                    )}
                  >
                    {skill.proficiency.slice(0, 3)}
                  </span>
                  <button
                    onClick={() => removeSkill(skill.name)}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-muted"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              </motion.div>
            )
          })}

          <div className="flex flex-1 items-center gap-2 min-w-[150px]">
            <Search className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 200)}
              onKeyDown={handleKeyDown}
              placeholder={skills.length === 0 ? "Search and add skills..." : "Add more..."}
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <AnimatePresence>
          {isFocused && (search.length > 0 || skills.length === 0) && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border bg-popover shadow-lg"
            >
              {search.length > 0 && filteredSuggestions.length > 0 ? (
                <div className="p-1">
                  {filteredSuggestions.map((s) => (
                    <button
                      key={s}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        addSkill(s)
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
                    >
                      <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                      {s}
                    </button>
                  ))}
                </div>
              ) : search.length === 0 ? (
                <div className="p-3">
                  <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Suggested Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_SKILLS.filter(
                      (s) => !skills.some((sk) => sk.name.toLowerCase() === s.toLowerCase())
                    )
                      .slice(0, 15)
                      .map((s) => (
                        <button
                          key={s}
                          onMouseDown={(e) => {
                            e.preventDefault()
                            addSkill(s)
                          }}
                          className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-accent"
                        >
                          + {s}
                        </button>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No matching skills found. Press Enter to add &quot;{search}&quot;.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {skills.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Proficiency Levels
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {skills.map((skill) => (
              <div
                key={skill.name}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <span className="text-sm font-medium">{skill.name}</span>
                <Select
                  value={skill.proficiency}
                  onValueChange={(v) =>
                    updateProficiency(skill.name, v as SkillEntry["proficiency"])
                  }
                >
                  <SelectTrigger className="w-[130px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROFICIENCY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="text-xs">
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
