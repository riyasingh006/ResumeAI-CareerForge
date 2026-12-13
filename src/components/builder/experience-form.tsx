"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Plus,
  Trash2,
  Briefcase,
  ChevronDown,
  ChevronUp,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Experience } from "@/types"

interface ExperienceFormProps {
  experience: Experience[]
  onChange: (experience: Experience[]) => void
}

const defaultExperience: Experience = {
  company: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  current: false,
  description: "",
  highlights: [],
}

export function ExperienceForm({ experience, onChange }: ExperienceFormProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(
    experience.length > 0 ? 0 : null
  )
  const [highlightInputs, setHighlightInputs] = useState<Record<number, string>>({})

  const addExperience = () => {
    const updated = [...experience, { ...defaultExperience }]
    onChange(updated)
    setExpandedIndex(updated.length - 1)
  }

  const removeExperience = (index: number) => {
    const updated = experience.filter((_, i) => i !== index)
    onChange(updated)
    setExpandedIndex(null)
  }

  const updateExperience = (
    index: number,
    field: keyof Experience,
    value: string | boolean | string[]
  ) => {
    const updated = experience.map((exp, i) =>
      i === index ? { ...exp, [field]: value } : exp
    )
    onChange(updated)
  }

  const addHighlight = (index: number) => {
    const input = highlightInputs[index]
    if (!input?.trim()) return
    const current = experience[index].highlights || []
    updateExperience(index, "highlights", [...current, input.trim()])
    setHighlightInputs((prev) => ({ ...prev, [index]: "" }))
  }

  const removeHighlight = (expIndex: number, highlightIndex: number) => {
    const current = experience[expIndex].highlights
    updateExperience(
      expIndex,
      "highlights",
      current.filter((_, i) => i !== highlightIndex)
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{"Experience"}</h2>
          <p className="text-muted-foreground mt-1">
            {"Add your work experience, starting with the most recent."}
          </p>
        </div>
        <Button onClick={addExperience} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          {"Add Experience"}
        </Button>
      </div>

      <AnimatePresence mode="popLayout">
        {experience.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">{"No experience added yet"}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  {"Click the button above to add your work experience."}
                </p>
                <Button onClick={addExperience} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  {"Add Your First Experience"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {experience.map((exp, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Card>
              <button
                type="button"
                className="w-full flex items-center justify-between p-4 text-left"
                onClick={() =>
                  setExpandedIndex(expandedIndex === index ? null : index)
                }
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Briefcase className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium">
                      {exp.position || `Experience ${index + 1}`}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {exp.company && `${exp.company}`}
                      {exp.location && ` • ${exp.location}`}
                      {exp.startDate &&
                        ` • ${exp.startDate} - ${exp.current ? "Present" : exp.endDate}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeExperience(index)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  {expandedIndex === index ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              <AnimatePresence>
                {expandedIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-4 border-t">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        <div className="space-y-2">
                          <Label>{"Position / Title *"}</Label>
                          <Input
                            placeholder={"Software Engineer"}
                            value={exp.position}
                            onChange={(e) =>
                              updateExperience(index, "position", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"Company *"}</Label>
                          <Input
                            placeholder={"Google"}
                            value={exp.company}
                            onChange={(e) =>
                              updateExperience(index, "company", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"Location"}</Label>
                          <Input
                            placeholder={"Mountain View, CA"}
                            value={exp.location}
                            onChange={(e) =>
                              updateExperience(index, "location", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label>{"Start Date"}</Label>
                          </div>
                          <Input
                            type="month"
                            value={exp.startDate}
                            onChange={(e) =>
                              updateExperience(index, "startDate", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"End Date"}</Label>
                          <Input
                            type="month"
                            value={exp.endDate}
                            disabled={exp.current}
                            onChange={(e) =>
                              updateExperience(index, "endDate", e.target.value)
                            }
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-6">
                          <input
                            type="checkbox"
                            id={`current-${index}`}
                            checked={exp.current}
                            onChange={(e) => {
                              updateExperience(index, "current", e.target.checked)
                              if (e.target.checked) {
                                updateExperience(index, "endDate", "")
                              }
                            }}
                            className="h-4 w-4 rounded border-gray-300"
                          />
                          <Label htmlFor={`current-${index}`} className="cursor-pointer">
                            {"Currently working here"}
                          </Label>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>{"Description"}</Label>
                        <Textarea
                          placeholder={"Describe your role and responsibilities..."}
                          rows={3}
                          value={exp.description}
                          onChange={(e) =>
                            updateExperience(index, "description", e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>{"Key Achievements / Highlights"}</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder={"e.g., Increased revenue by 30% through..."}
                            value={highlightInputs[index] || ""}
                            onChange={(e) =>
                              setHighlightInputs((prev) => ({
                                ...prev,
                                [index]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                addHighlight(index)
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addHighlight(index)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {exp.highlights?.map((highlight, hIdx) => (
                            <div
                              key={hIdx}
                              className="flex items-center gap-1 bg-secondary rounded-md px-2 py-1 text-sm"
                            >
                              <span>{highlight}</span>
                              <button
                                type="button"
                                onClick={() => removeHighlight(index, hIdx)}
                                className="ml-1 text-muted-foreground hover:text-destructive"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
