"use client"

import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, X, Code2, Sparkles, Lightbulb } from "lucide-react"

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
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { SkillCategory, SkillItem } from "@/types"

interface SkillsFormProps {
  skills: SkillCategory[]
  onChange: (skills: SkillCategory[]) => void
}

const SUGGESTED_CATEGORIES: Record<string, string[]> = {
  "Programming Languages": [
    "JavaScript",
    "TypeScript",
    "Python",
    "Java",
    "C++",
    "Go",
    "Rust",
    "Ruby",
    "Swift",
    "Kotlin",
  ],
  Frontend: [
    "React",
    "Next.js",
    "Vue.js",
    "Angular",
    "Tailwind CSS",
    "HTML5",
    "CSS3",
    "Redux",
    "GraphQL",
    "Svelte",
  ],
  Backend: [
    "Node.js",
    "Express",
    "Django",
    "Spring Boot",
    "FastAPI",
    "Ruby on Rails",
    "ASP.NET",
    "Flask",
    "NestJS",
  ],
  "Cloud & DevOps": [
    "AWS",
    "Azure",
    "GCP",
    "Docker",
    "Kubernetes",
    "CI/CD",
    "Terraform",
    "Jenkins",
    "GitHub Actions",
    "Linux",
  ],
  Databases: [
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "Redis",
    "Elasticsearch",
    "DynamoDB",
    "Firebase",
    "Supabase",
    "Prisma",
  ],
  "AI / ML": [
    "TensorFlow",
    "PyTorch",
    "Scikit-learn",
    "OpenAI API",
    "LangChain",
    "NLP",
    "Computer Vision",
    "Pandas",
    "NumPy",
    "Hugging Face",
  ],
}

const CATEGORY_KEY_MAP: Record<string, string> = {
  "Programming Languages": "programming",
  "Frontend": "frontend",
  "Backend": "backend",
  "Cloud & DevOps": "cloud",
  "Databases": "databases",
  "AI / ML": "ai",
}

const LEVELS: { value: SkillItem["level"]; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
]

const LEVEL_COLORS: Record<string, string> = {
  beginner: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  intermediate: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  advanced: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  expert: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
}

export function SkillsForm({ skills, onChange }: SkillsFormProps) {
  const [newSkillName, setNewSkillName] = useState("")
  const [newSkillLevel, setNewSkillLevel] = useState<SkillItem["level"]>("intermediate")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)

  const addCategory = useCallback(() => {
    const name = prompt("Enter skill category name:")
    if (!name?.trim()) return
    const exists = skills.some(
      (c) => c.category.toLowerCase() === name.trim().toLowerCase()
    )
    if (exists) return
    onChange([...skills, { category: name.trim(), skills: [] }])
  }, [skills, onChange])

  const removeCategory = useCallback(
    (index: number) => {
      onChange(skills.filter((_, i) => i !== index))
    },
    [skills, onChange]
  )

  const addSkill = useCallback(
    (categoryIndex: number) => {
      if (!newSkillName.trim()) return
      const existing = skills[categoryIndex].skills.some(
        (s) => s.name.toLowerCase() === newSkillName.trim().toLowerCase()
      )
      if (existing) return

      const updated = skills.map((cat, i) => {
        if (i !== categoryIndex) return cat
        return {
          ...cat,
          skills: [
            ...cat.skills,
            { name: newSkillName.trim(), level: newSkillLevel },
          ],
        }
      })
      onChange(updated)
      setNewSkillName("")
    },
    [skills, onChange, newSkillName, newSkillLevel]
  )

  const removeSkill = useCallback(
    (categoryIndex: number, skillIndex: number) => {
      const updated = skills.map((cat, i) => {
        if (i !== categoryIndex) return cat
        return {
          ...cat,
          skills: cat.skills.filter((_, j) => j !== skillIndex),
        }
      })
      onChange(updated)
    },
    [skills, onChange]
  )

  const addSuggestedSkill = useCallback(
    (categoryIndex: number, skillName: string) => {
      const existing = skills[categoryIndex].skills.some(
        (s) => s.name.toLowerCase() === skillName.toLowerCase()
      )
      if (existing) return
      const updated = skills.map((cat, i) => {
        if (i !== categoryIndex) return cat
        return {
          ...cat,
          skills: [...cat.skills, { name: skillName, level: "intermediate" as const }],
        }
      })
      onChange(updated)
    },
    [skills, onChange]
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{"Skills"}</h2>
          <p className="text-muted-foreground mt-1">
            {"Organize your skills by category and proficiency level."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSuggestions(!showSuggestions)}
          >
            <Lightbulb className="h-4 w-4 mr-1" />
            {"Suggestions"}
          </Button>
          <Button onClick={addCategory} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            {"Add Category"}
          </Button>
        </div>
      </div>

      {showSuggestions && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                {"Suggested Skills by Category"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(SUGGESTED_CATEGORIES).map(
                ([category, suggestedSkills]) => (
                  <div key={category}>
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">
                      {CATEGORY_KEY_MAP[category] ? ({
                        programming: "Programming Languages",
                        frontend: "Frontend",
                        backend: "Backend",
                        cloud: "Cloud & DevOps",
                        databases: "Databases",
                        ai: "AI / ML",
                      } as Record<string, string>)[CATEGORY_KEY_MAP[category]] || category : category}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestedSkills.map((skill) => {
                        const alreadyAdded = skills.some((cat) =>
                          cat.skills.some(
                            (s) =>
                              s.name.toLowerCase() === skill.toLowerCase()
                          )
                        )
                        return (
                          <Badge
                            key={skill}
                            variant={alreadyAdded ? "secondary" : "outline"}
                            className={`cursor-pointer text-xs ${
                              alreadyAdded ? "opacity-50" : "hover:bg-primary/10"
                            }`}
                            onClick={() => {
                              if (alreadyAdded) return
                              const catIdx = skills.findIndex(
                                (c) => c.category === category
                              )
                              if (catIdx >= 0) {
                                addSuggestedSkill(catIdx, skill)
                              } else {
                                const newSkills = [
                                  ...skills,
                                  {
                                    category,
                                    skills: [
                                      { name: skill, level: "intermediate" as const },
                                    ],
                                  },
                                ]
                                onChange(newSkills)
                              }
                            }}
                          >
                            {alreadyAdded && "✓ "}
                            {skill}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                )
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      <AnimatePresence mode="popLayout">
        {skills.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Code2 className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">{"No skills added yet"}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  {"Add skill categories to organize your technical abilities."}
                </p>
                <Button onClick={addCategory} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  {"Add Your First Category"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {skills.map((category, catIndex) => (
          <motion.div
            key={category.category}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{category.category}</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeCategory(catIndex)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2 mb-3">
                  {category.skills.map((skill, skillIndex) => (
                    <div
                      key={skill.name}
                      className="flex items-center gap-1.5"
                    >
                      <Badge
                        variant="secondary"
                        className={LEVEL_COLORS[skill.level]}
                      >
                        {skill.name}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => removeSkill(catIndex, skillIndex)}
                        className="text-muted-foreground hover:text-destructive rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {category.skills.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      {"No skills in this category yet."}
                    </p>
                  )}
                </div>

                <Separator />

                <div className="flex items-end gap-2">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs">{"Add Skill"}</Label>
                    <Input
                      placeholder={"Skill name"}
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          addSkill(catIndex)
                        }
                      }}
                    />
                  </div>
                  <div className="w-40 space-y-1">
                    <Label className="text-xs">{"Level"}</Label>
                    <Select
                      value={newSkillLevel}
                      onValueChange={(v) =>
                        setNewSkillLevel(v as SkillItem["level"])
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LEVELS.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => addSkill(catIndex)}
                    disabled={!newSkillName.trim()}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
