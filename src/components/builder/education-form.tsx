"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, GraduationCap, ChevronDown, ChevronUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Education } from "@/types"

interface EducationFormProps {
  education: Education[]
  onChange: (education: Education[]) => void
}

const defaultEducation: Education = {
  institution: "",
  degree: "",
  field: "",
  startDate: "",
  endDate: "",
  gpa: "",
  highlights: [],
}

export function EducationForm({ education, onChange }: EducationFormProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(
    education.length > 0 ? 0 : null
  )
  const [highlightInputs, setHighlightInputs] = useState<Record<number, string>>({})

  const addEducation = () => {
    const updated = [...education, { ...defaultEducation }]
    onChange(updated)
    setExpandedIndex(updated.length - 1)
  }

  const removeEducation = (index: number) => {
    const updated = education.filter((_, i) => i !== index)
    onChange(updated)
    setExpandedIndex(null)
  }

  const updateEducation = (
    index: number,
    field: keyof Education,
    value: string | string[]
  ) => {
    const updated = education.map((edu, i) =>
      i === index ? { ...edu, [field]: value } : edu
    )
    onChange(updated)
  }

  const addHighlight = (index: number) => {
    const input = highlightInputs[index]
    if (!input?.trim()) return
    const current = education[index].highlights || []
    updateEducation(index, "highlights", [...current, input.trim()])
    setHighlightInputs((prev) => ({ ...prev, [index]: "" }))
  }

  const removeHighlight = (eduIndex: number, highlightIndex: number) => {
    const current = education[eduIndex].highlights
    updateEducation(
      eduIndex,
      "highlights",
      current.filter((_, i) => i !== highlightIndex)
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{"Education"}</h2>
          <p className="text-muted-foreground mt-1">
            {"Add your educational background, starting with the most recent."}
          </p>
        </div>
        <Button onClick={addEducation} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          {"Add Education"}
        </Button>
      </div>

      <AnimatePresence mode="popLayout">
        {education.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <GraduationCap className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">{"No education added yet"}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  {"Click the button above to add your educational background."}
                </p>
                <Button onClick={addEducation} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  {"Add Your First Education"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {education.map((edu, index) => (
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
                    <GraduationCap className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium">
                      {edu.institution || `Education ${index + 1}`}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {edu.degree && edu.field
                        ? `${edu.degree} in ${edu.field}`
                        : edu.degree || "Degree not specified"}
                      {edu.startDate && ` • ${edu.startDate} - ${edu.endDate || "Present"}`}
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
                      removeEducation(index)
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
                          <Label>{"Institution *"}</Label>
                          <Input
                            placeholder={"University of California, Berkeley"}
                            value={edu.institution}
                            onChange={(e) =>
                              updateEducation(index, "institution", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"Degree *"}</Label>
                          <Input
                            placeholder={"Bachelor of Science"}
                            value={edu.degree}
                            onChange={(e) =>
                              updateEducation(index, "degree", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"Field of Study *"}</Label>
                          <Input
                            placeholder={"Computer Science"}
                            value={edu.field}
                            onChange={(e) =>
                              updateEducation(index, "field", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"GPA"}</Label>
                          <Input
                            placeholder={"3.8/4.0"}
                            value={edu.gpa}
                            onChange={(e) =>
                              updateEducation(index, "gpa", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"Start Date"}</Label>
                          <Input
                            type="month"
                            value={edu.startDate}
                            onChange={(e) =>
                              updateEducation(index, "startDate", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"End Date"}</Label>
                          <Input
                            type="month"
                            value={edu.endDate}
                            onChange={(e) =>
                              updateEducation(index, "endDate", e.target.value)
                            }
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>{"Highlights"}</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder={"e.g., Dean's List, Relevant coursework..."}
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
                          {edu.highlights?.map((highlight, hIdx) => (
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
