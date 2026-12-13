"use client"

import { useState, useCallback, useMemo } from "react"
import { Sparkles, Loader2, Settings2, FileText } from "lucide-react"
import {
  CATEGORIES, PROGRAMMING_LANGUAGES, CODING_TOPICS, BEHAVIORAL_TOPICS,
  COMMUNICATION_LANGUAGES, DIFFICULTY_LEVELS, EXPERIENCE_LEVELS,
  QUESTION_COUNTS, COMPANIES, INTERVIEW_FOCUS_OPTIONS, LANGUAGE_NAMES,
} from "@/lib/interview-data"
import type {
  InterviewCategory, DifficultyLevel, ExperienceLevel,
  InterviewFocus,
} from "@/types/interview"
import { SearchableSelect } from "@/components/ui/searchable-select"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { cn, formatDate } from "@/lib/utils"
import { useAppStore } from "@/store"

interface InterviewFormValues {
  category: InterviewCategory
  programmingLanguage: string
  codingTopic: string
  behavioralTopic: string
  communicationLanguage: string
  company: string
  experienceLevel: ExperienceLevel
  difficulty: DifficultyLevel
  questionCount: string
  customCount: string
  interviewFocus: InterviewFocus
  resumeId: string
}

interface InterviewFormProps {
  onGenerate: (values: InterviewFormValues) => void
  isGenerating: boolean
  hasResume: boolean
  initialValues?: Partial<InterviewFormValues>
}

export type { InterviewFormValues }

const DEFAULT_VALUES: InterviewFormValues = {
  category: "technical",
  programmingLanguage: "",
  codingTopic: "",
  behavioralTopic: "",
  communicationLanguage: "english",
  company: "",
  experienceLevel: "1-3",
  difficulty: "mixed",
  questionCount: "10",
  customCount: "",
  interviewFocus: "all",
  resumeId: "",
}

export function InterviewForm({ onGenerate, isGenerating, hasResume, initialValues }: InterviewFormProps) {
  const resumes = useAppStore((s) => s.resumes)
  const currentResumeId = useAppStore((s) => s.currentResume?.id)

  const [values, setValues] = useState<InterviewFormValues>({
    ...DEFAULT_VALUES,
    ...initialValues,
  })

  const update = useCallback(<K extends keyof InterviewFormValues>(key: K, val: InterviewFormValues[K]) => {
    setValues(prev => ({ ...prev, [key]: val }))
  }, [])

  const showLanguage = values.category === "technical"
  const showCodingTopics = values.category === "coding"
  const showBehavioralTopics = values.category === "behavioral"
  const showHRFields = values.category === "hr"
  const showResumeFields = values.category === "resume-based"

  const showCompany = values.category !== "coding" && values.category !== "technical"
  const showExperienceLevel = values.category === "hr" || values.category === "behavioral"

  const effectiveResumeId = values.resumeId || currentResumeId || resumes[0]?.id || ""

  const selectedResume = useMemo(
    () => resumes.find((r) => r.id === effectiveResumeId) ?? null,
    [resumes, effectiveResumeId]
  )

  const canGenerate = useMemo(() => {
    if (isGenerating) return false
    if (values.category === "resume-based" && (!hasResume || !effectiveResumeId)) return false
    const count = values.questionCount === "custom" ? parseInt(values.customCount) : parseInt(values.questionCount)
    if (isNaN(count) || count < 1) return false
    return true
  }, [isGenerating, values.category, values.questionCount, values.customCount, hasResume, effectiveResumeId])

  const handleSubmit = useCallback(() => {
    if (!canGenerate) return
    onGenerate(values)
  }, [canGenerate, onGenerate, values])

  const categoryIcons: Record<string, string> = {
    technical: "⚙️", coding: "💻", hr: "👤", behavioral: "🧠",
    "resume-based": "📄", "mock-interview": "🎤",
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <Settings2 className="h-3.5 w-3.5 text-primary" />
          Interview Category
        </Label>
        <div className="grid gap-5 auto-rows-min" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          {CATEGORIES.map(cat => {
            const isSelected = values.category === cat.value
            const isDisabled = cat.value === "resume-based" && !hasResume
            return (
              <button
                key={cat.value}
                onClick={() => { if (!isDisabled) update("category", cat.value) }}
                disabled={isDisabled}
                className={cn(
                  "relative rounded-xl border-2 p-5 text-left transition-all duration-200 overflow-hidden",
                  "flex flex-col items-start justify-start gap-3 min-h-[170px] w-full",
                  "break-words whitespace-normal",
                  isSelected
                    ? "border-primary/80 bg-primary/5 ring-2 ring-primary/20"
                    : "border-border hover:border-primary/40 hover:scale-[1.02]",
                  isDisabled && "opacity-40 cursor-not-allowed"
                )}
              >
                <span className="text-[2.25rem] leading-none shrink-0">{categoryIcons[cat.value]}</span>
                <div className="flex flex-col items-start gap-1.5 w-full overflow-hidden">
                  <p className="text-lg font-bold leading-tight">{cat.label}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed overflow-hidden text-ellipsis break-words whitespace-normal line-clamp-3">
                    {cat.desc}
                  </p>
                </div>
                {isSelected && (
                  <span className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-primary/20" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {showLanguage && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Programming Language / Technology</Label>
          <SearchableSelect
            options={PROGRAMMING_LANGUAGES.map(l => l.label)}
            value={LANGUAGE_NAMES[values.programmingLanguage] || values.programmingLanguage}
            onChange={(val) => {
              const found = PROGRAMMING_LANGUAGES.find(l => l.label === val)
              update("programmingLanguage", found ? found.value : val)
            }}
            placeholder="Search technology..."
            allowCustom
            emptyMessage="Type to add a custom technology"
          />
        </div>
      )}

      {showCodingTopics && (
        <>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Programming Language</Label>
            <SearchableSelect
              options={PROGRAMMING_LANGUAGES.map(l => l.label)}
              value={LANGUAGE_NAMES[values.programmingLanguage] || values.programmingLanguage}
              onChange={(val) => {
                const found = PROGRAMMING_LANGUAGES.find(l => l.label === val)
                update("programmingLanguage", found ? found.value : val)
              }}
              placeholder="Select language..."
              allowCustom
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Topic</Label>
            <Select value={values.codingTopic} onValueChange={(v) => update("codingTopic", v)}>
              <SelectTrigger><SelectValue placeholder="Select topic (optional)" /></SelectTrigger>
              <SelectContent>
                {CODING_TOPICS.map(t => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Company-wise Coding</Label>
            <SearchableSelect
              options={COMPANIES}
              value={values.company}
              onChange={(val) => update("company", val)}
              placeholder="Search company (optional)"
              allowCustom
            />
          </div>
        </>
      )}

      {showBehavioralTopics && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Behavioral Topic</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {BEHAVIORAL_TOPICS.map(t => (
              <button
                key={t.value}
                onClick={() => update("behavioralTopic", values.behavioralTopic === t.value ? "" : t.value)}
                className={cn(
                  "px-3 py-1.5 rounded-lg border text-xs font-medium transition-all",
                  values.behavioralTopic === t.value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/30 text-muted-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {showHRFields && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Communication Language</Label>
            <Select value={values.communicationLanguage} onValueChange={(v) => update("communicationLanguage", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {COMMUNICATION_LANGUAGES.map(l => (
                  <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Company</Label>
            <SearchableSelect
              options={COMPANIES}
              value={values.company}
              onChange={(val) => update("company", val)}
              placeholder="Select company (optional)"
              allowCustom
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Difficulty</Label>
          <Select value={values.difficulty} onValueChange={(v) => update("difficulty", v as DifficultyLevel)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {DIFFICULTY_LEVELS.map(d => (
                <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Question Count</Label>
          <Select value={values.questionCount} onValueChange={(v) => update("questionCount", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {QUESTION_COUNTS.map(q => (
                <SelectItem key={q.value} value={q.value}>{q.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {values.questionCount === "custom" && (
            <Input
              type="number"
              min={1}
              max={200}
              placeholder="1 – 200"
              value={values.customCount}
              onChange={(e) => update("customCount", e.target.value)}
              className="mt-2"
            />
          )}
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Interview Focus</Label>
          <Select value={values.interviewFocus} onValueChange={(v) => update("interviewFocus", v as InterviewFocus)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {INTERVIEW_FOCUS_OPTIONS.map(f => (
                <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {showExperienceLevel && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Experience Level</Label>
            <Select value={values.experienceLevel} onValueChange={(v) => update("experienceLevel", v as ExperienceLevel)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {EXPERIENCE_LEVELS.map(e => (
                  <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Company</Label>
            <SearchableSelect
              options={COMPANIES}
              value={values.company}
              onChange={(val) => update("company", val)}
              placeholder="Company (optional)"
              allowCustom
            />
          </div>
        </div>
      )}

      {showCompany && !showHRFields && !showExperienceLevel && values.category !== "coding" && values.category !== "technical" && values.category !== "behavioral" && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">Company (optional)</Label>
          <SearchableSelect
            options={COMPANIES}
            value={values.company}
            onChange={(val) => update("company", val)}
            placeholder="Search company..."
            allowCustom
          />
        </div>
      )}

      {showResumeFields && (
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-primary" />
            Select Resume
          </Label>
          {hasResume && resumes.length > 0 ? (
            <>
              <Select value={effectiveResumeId} onValueChange={(v) => update("resumeId", v)}>
                <SelectTrigger><SelectValue placeholder="Choose a resume..." /></SelectTrigger>
                <SelectContent>
                  {resumes.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.fileName} · {formatDate(r.updatedAt)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3">
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  {selectedResume
                    ? `Questions will be generated strictly from "${selectedResume.fileName}" — its projects, skills, experience, and certifications. Nothing outside the resume will be invented.`
                    : "Questions will be generated based on your selected resume."}
                </p>
              </div>
            </>
          ) : (
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3">
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Upload a resume below to unlock Resume Based questions.
              </p>
            </div>
          )}
        </div>
      )}

      {values.category === "mock-interview" && (
        <div className="rounded-lg bg-violet-500/10 border border-violet-500/20 p-3 space-y-1">
          <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">Mock Interview Flow</p>
          <p className="text-xs text-violet-600/70 dark:text-violet-400/70">
            Introduction → Technical → Coding → HR → Behavioral → Project → Resume → Feedback
          </p>
        </div>
      )}

      <Button
        size="lg"
        className="w-full gap-2"
        disabled={!canGenerate}
        onClick={handleSubmit}
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Generating Questions...
          </>
        ) : values.category === "mock-interview" ? (
          <>
            <Sparkles className="h-4 w-4" />
            Start Mock Interview
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate Questions
          </>
        )}
      </Button>
    </div>
  )
}
