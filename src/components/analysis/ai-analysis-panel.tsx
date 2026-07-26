"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  SpellCheck,
  Palette,
  ChevronDown,
  ChevronUp,
  Star,
  FileText,
  Key,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Award,
} from "lucide-react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import type { AIAnalysis } from "@/types"

interface AIAnalysisPanelProps {
  analysis: AIAnalysis
}

const TAB_ITEMS = [
  { value: "summary", label: "Summary", icon: FileText },
  { value: "strengths", label: "Strengths", icon: CheckCircle2 },
  { value: "weaknesses", label: "Weaknesses", icon: AlertTriangle },
  { value: "suggestions", label: "Suggestions", icon: Lightbulb },
  { value: "keywords", label: "Keywords", icon: Key },
  { value: "grammar", label: "Grammar", icon: SpellCheck },
  { value: "formatting", label: "Formatting", icon: Palette },
] as const

interface CollapsibleSectionProps {
  title: string
  icon: React.ReactNode
  count?: number
  defaultOpen?: boolean
  children: React.ReactNode
}

function CollapsibleSection({
  title,
  icon,
  count,
  defaultOpen = false,
  children,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="rounded-lg border">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-3 text-left hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium">{title}</span>
          {count !== undefined && (
            <Badge variant="secondary" className="text-[10px] h-5 px-1.5">
              {count}
            </Badge>
          )}
        </div>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t p-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function AnalysisList({
  items,
  variant,
}: {
  items: string[]
  variant: "positive" | "negative" | "info"
}) {
  const iconMap = {
    positive: <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />,
    negative: <AlertTriangle className="h-4 w-4 text-orange-500 flex-shrink-0" />,
    info: <Lightbulb className="h-4 w-4 text-blue-500 flex-shrink-0" />,
  }

  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <motion.li
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="flex items-start gap-2 text-sm"
        >
          {iconMap[variant]}
          <span className="text-muted-foreground">{item}</span>
        </motion.li>
      ))}
    </ul>
  )
}

export function AIAnalysisPanel({ analysis }: AIAnalysisPanelProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">AI Analysis</h3>
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {TAB_ITEMS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="flex items-center gap-1.5 text-xs data-[state=active]:bg-background"
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="mt-4">
          <TabsContent value="summary" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-gradient-to-br from-card to-muted/20 p-5"
            >
              <p className="text-sm leading-relaxed text-muted-foreground">
                {analysis.professionalSummary}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-background/50 p-3 text-center">
                  <p className="text-xs text-muted-foreground">Recruiter Impression</p>
                  <p className="mt-1 text-sm font-medium">{analysis.recruiterImpression}</p>
                </div>
                <div className="rounded-lg bg-background/50 p-3 text-center">
                  <p className="text-xs text-muted-foreground">Resume Ranking</p>
                  <p className="mt-1 text-sm font-medium">{analysis.resumeRanking}</p>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="strengths" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-gradient-to-br from-emerald-500/5 to-transparent p-5"
            >
              <AnalysisList items={analysis.strengths} variant="positive" />
            </motion.div>
          </TabsContent>

          <TabsContent value="weaknesses" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-gradient-to-br from-orange-500/5 to-transparent p-5"
            >
              <AnalysisList items={analysis.weaknesses} variant="negative" />
            </motion.div>
          </TabsContent>

          <TabsContent value="suggestions" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <CollapsibleSection
                title="Achievements"
                icon={<Star className="h-4 w-4 text-yellow-500" />}
                count={analysis.achievementSuggestions.length}
                defaultOpen
              >
                <AnalysisList
                  items={analysis.achievementSuggestions}
                  variant="info"
                />
              </CollapsibleSection>

              <CollapsibleSection
                title="Projects"
                icon={<FolderGit2 className="h-4 w-4 text-blue-500" />}
                count={analysis.projectSuggestions.length}
              >
                <AnalysisList
                  items={analysis.projectSuggestions}
                  variant="info"
                />
              </CollapsibleSection>

              <CollapsibleSection
                title="Certifications"
                icon={<Award className="h-4 w-4 text-purple-500" />}
                count={analysis.certificationSuggestions.length}
              >
                <AnalysisList
                  items={analysis.certificationSuggestions}
                  variant="info"
                />
              </CollapsibleSection>

              <CollapsibleSection
                title="Internships"
                icon={<Briefcase className="h-4 w-4 text-indigo-500" />}
                count={analysis.internshipSuggestions.length}
              >
                <AnalysisList
                  items={analysis.internshipSuggestions}
                  variant="info"
                />
              </CollapsibleSection>
            </motion.div>
          </TabsContent>

          <TabsContent value="keywords" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-gradient-to-br from-blue-500/5 to-transparent p-5"
            >
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Strengths
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.strengths.map((s, i) => (
                      <Badge key={i} variant="success" className="text-xs">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-blue-500" />
                    Salary Estimate
                  </h4>
                  <p className="text-lg font-bold text-primary">
                    {analysis.salaryEstimate}
                  </p>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="grammar" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-gradient-to-br from-purple-500/5 to-transparent p-5"
            >
              <AnalysisList
                items={analysis.grammarSuggestions}
                variant="info"
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="formatting" className="mt-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-gradient-to-br from-indigo-500/5 to-transparent p-5"
            >
              <AnalysisList
                items={analysis.formattingSuggestions}
                variant="info"
              />
            </motion.div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
