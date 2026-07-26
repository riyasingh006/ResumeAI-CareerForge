"use client"

import { useState } from "react"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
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

const LETTER_TYPES: {
  id: CoverLetterType
  label: string
  description: string
  icon: React.ElementType
  color: string
}[] = [
  {
    id: "professional",
    label: "Professional",
    description: "Standard cover letter for experienced professionals",
    icon: Briefcase,
    color: "text-blue-600 bg-blue-50 dark:bg-blue-950/30 dark:text-blue-400",
  },
  {
    id: "internship",
    label: "Internship",
    description: "Tailored for internship applications",
    icon: GraduationCap,
    color:
      "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400",
  },
  {
    id: "sde",
    label: "SDE",
    description: "Software Development Engineer focused",
    icon: Code2,
    color:
      "text-violet-600 bg-violet-50 dark:bg-violet-950/30 dark:text-violet-400",
  },
  {
    id: "ai-engineer",
    label: "AI Engineer",
    description: "For AI/ML engineering roles",
    icon: Brain,
    color:
      "text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400",
  },
  {
    id: "data-scientist",
    label: "Data Scientist",
    description: "For data science and analytics roles",
    icon: BarChart3,
    color:
      "text-rose-600 bg-rose-50 dark:bg-rose-950/30 dark:text-rose-400",
  },
]

export function CoverLetterForm({ onGenerate, isGenerating }: CoverLetterFormProps) {
  const [selectedType, setSelectedType] = useState<CoverLetterType>("professional")
  const [jobTitle, setJobTitle] = useState("")
  const [company, setCompany] = useState("")
  const [tone, setTone] = useState("formal")

  const canGenerate = jobTitle.trim() && company.trim() && !isGenerating

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Label className="text-base font-semibold">Cover Letter Type</Label>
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
                  {type.description}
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
            Job Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="job-title"
            placeholder="Senior Software Engineer"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company-name">
            Company Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="company-name"
            placeholder="Google"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Tone</Label>
        <Select value={tone} onValueChange={setTone}>
          <SelectTrigger className="w-full md:w-60">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="formal">Formal</SelectItem>
            <SelectItem value="conversational">Conversational</SelectItem>
            <SelectItem value="enthusiastic">Enthusiastic</SelectItem>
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
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate Cover Letter
          </>
        )}
      </Button>
    </div>
  )
}
