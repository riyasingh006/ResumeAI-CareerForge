"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import {
  Sparkles,
  Briefcase,
  GraduationCap,
  Code2,
  Brain,
  BarChart3,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SearchableSelect } from "@/components/ui/searchable-select"
import { cn } from "@/lib/utils"
import { JOB_TITLES } from "@/lib/job-titles"
import { COMPANIES } from "@/lib/companies"
import type { CoverLetterType } from "@/types"

interface CoverLetterFormProps {
  onGenerate: (data: {
    type: CoverLetterType
    jobTitle: string
    company: string
    tone: string
  }) => void
  isGenerating: boolean
}

const TONES = [
  "Formal",
  "Professional",
  "Conversational",
  "Friendly",
  "Confident",
  "Enthusiastic",
  "Persuasive",
  "Executive",
  "Technical",
  "ATS Optimized",
]

function loadRecent(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]")
  } catch {
    return []
  }
}

function saveRecent(key: string, value: string) {
  try {
    const current = loadRecent(key)
    const updated = [value, ...current.filter((v) => v !== value)].slice(0, 8)
    localStorage.setItem(key, JSON.stringify(updated))
  } catch {}
}

export function CoverLetterForm({ onGenerate, isGenerating }: CoverLetterFormProps) {
  const [selectedType, setSelectedType] = useState<CoverLetterType>("professional")
  const [jobTitle, setJobTitle] = useState("")
  const [company, setCompany] = useState("")
  const [tone, setTone] = useState("formal")

  const canGenerate = jobTitle.trim() && company.trim() && !isGenerating

  const recentTitles = loadRecent("recent-job-titles")
  const recentCompanies = loadRecent("recent-companies")

  const handleJobTitleChange = useCallback((val: string) => {
    setJobTitle(val)
    saveRecent("recent-job-titles", val)
  }, [])

  const handleCompanyChange = useCallback((val: string) => {
    setCompany(val)
    saveRecent("recent-companies", val)
  }, [])

  const LETTER_TYPES: {
    id: CoverLetterType
    label: string
    desc: string
    icon: React.ElementType
    color: string
  }[] = [
    {
      id: "professional",
      label: "Professional",
      desc: "Standard cover letter for experienced professionals",
      icon: Briefcase,
      color: "text-blue-600 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400",
    },
    {
      id: "internship",
      label: "Internship",
      desc: "Tailored for internship applications",
      icon: GraduationCap,
      color:
        "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400",
    },
    {
      id: "sde",
      label: "SDE",
      desc: "Software Development Engineer focused",
      icon: Code2,
      color:
        "text-violet-600 bg-violet-50 dark:bg-violet-950/30 dark:text-violet-400",
    },
    {
      id: "ai-engineer",
      label: "AI Engineer",
      desc: "For AI/ML engineering roles",
      icon: Brain,
      color:
        "text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400",
    },
    {
      id: "data-scientist",
      label: "Data Scientist",
      desc: "For data science and analytics roles",
      icon: BarChart3,
      color:
        "text-rose-600 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-400",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Label className="text-base font-semibold">{"Cover Letter Type"}</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LETTER_TYPES.map((type) => {
            const Icon = type.icon
            const isSelected = selectedType === type.id
            return (
              <motion.button
                key={type.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedType(type.id)}
                className={cn(
                  "relative p-4 rounded-xl border-2 text-left transition-all",
                  isSelected
                    ? "border-primary ring-2 ring-primary/20 bg-primary/5"
                    : "border-border hover:border-primary/30"
                )}
              >
                <div className={cn("inline-flex p-2 rounded-lg mb-2", type.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-sm">{type.label}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {type.desc}
                </p>
                {isSelected && (
                  <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary" />
                )}
              </motion.button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="job-title">
            {"Job Title *"}
          </Label>
          <SearchableSelect
            options={JOB_TITLES}
            value={jobTitle}
            onChange={handleJobTitleChange}
            placeholder={"e.g. Senior Software Engineer"}
            recentlyUsed={recentTitles}
            allowCustom={true}
            emptyMessage={"No matching roles. Type to add a custom title."}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company-name">
            {"Company Name *"}
          </Label>
          <SearchableSelect
            options={COMPANIES}
            value={company}
            onChange={handleCompanyChange}
            placeholder={"e.g. Google"}
            recentlyUsed={recentCompanies}
            allowCustom={true}
            emptyMessage={"No matching companies. Type to add a custom company."}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>{"Tone"}</Label>
        <Select value={tone} onValueChange={setTone}>
          <SelectTrigger className="w-full md:w-60">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {TONES.map((t) => (
              <SelectItem key={t.toLowerCase()} value={t.toLowerCase()}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        size="lg"
        className="w-full md:w-auto"
        disabled={!canGenerate}
        onClick={() =>
          onGenerate({ type: selectedType, jobTitle, company, tone })
        }
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            {"Generating..."}
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            {"Generate Cover Letter"}
          </>
        )}
      </Button>
    </div>
  )
}
