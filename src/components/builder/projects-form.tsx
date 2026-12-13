"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Trash2, FolderKanban, ChevronDown, ChevronUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Project } from "@/types"

interface ProjectsFormProps {
  projects: Project[]
  onChange: (projects: Project[]) => void
}

const defaultProject: Project = {
  name: "",
  description: "",
  technologies: [],
  url: "",
  github: "",
  highlights: [],
}

export function ProjectsForm({ projects, onChange }: ProjectsFormProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(
    projects.length > 0 ? 0 : null
  )
  const [techInput, setTechInput] = useState<Record<number, string>>({})
  const [highlightInputs, setHighlightInputs] = useState<Record<number, string>>({})

  const addProject = () => {
    const updated = [...projects, { ...defaultProject }]
    onChange(updated)
    setExpandedIndex(updated.length - 1)
  }

  const removeProject = (index: number) => {
    const updated = projects.filter((_, i) => i !== index)
    onChange(updated)
    setExpandedIndex(null)
  }

  const updateProject = (
    index: number,
    field: keyof Project,
    value: string | string[]
  ) => {
    const updated = projects.map((proj, i) =>
      i === index ? { ...proj, [field]: value } : proj
    )
    onChange(updated)
  }

  const addTech = (index: number) => {
    const input = techInput[index]
    if (!input?.trim()) return
    const techs = input
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
    const current = projects[index].technologies || []
    updateProject(index, "technologies", [...current, ...techs])
    setTechInput((prev) => ({ ...prev, [index]: "" }))
  }

  const removeTech = (projIndex: number, techIndex: number) => {
    const current = projects[projIndex].technologies
    updateProject(
      projIndex,
      "technologies",
      current.filter((_, i) => i !== techIndex)
    )
  }

  const addHighlight = (index: number) => {
    const input = highlightInputs[index]
    if (!input?.trim()) return
    const current = projects[index].highlights || []
    updateProject(index, "highlights", [...current, input.trim()])
    setHighlightInputs((prev) => ({ ...prev, [index]: "" }))
  }

  const removeHighlight = (projIndex: number, highlightIndex: number) => {
    const current = projects[projIndex].highlights
    updateProject(
      projIndex,
      "highlights",
      current.filter((_, i) => i !== highlightIndex)
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{"Projects"}</h2>
          <p className="text-muted-foreground mt-1">
            {"Showcase your best projects and side work."}
          </p>
        </div>
        <Button onClick={addProject} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          {"Add Project"}
        </Button>
      </div>

      <AnimatePresence mode="popLayout">
        {projects.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <FolderKanban className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">{"No projects added yet"}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">
                  {"Projects demonstrate your practical skills and creativity."}
                </p>
                <Button onClick={addProject} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  {"Add Your First Project"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {projects.map((project, index) => (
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
                    <FolderKanban className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium">
                      {project.name || `Project ${index + 1}`}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {project.description || "No description"}
                      {project.technologies.length > 0 &&
                        ` • ${project.technologies.slice(0, 3).join(", ")}${
                          project.technologies.length > 3 ? "..." : ""
                        }`}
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
                      removeProject(index)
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
                          <Label>{"Project Name *"}</Label>
                          <Input
                            placeholder={"E-Commerce Platform"}
                            value={project.name}
                            onChange={(e) =>
                              updateProject(index, "name", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{"Project URL"}</Label>
                          <Input
                            placeholder={"https://myproject.com"}
                            value={project.url || ""}
                            onChange={(e) =>
                              updateProject(index, "url", e.target.value)
                            }
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label>{"GitHub Repository"}</Label>
                          <Input
                            placeholder={"https://github.com/user/project"}
                            value={project.github || ""}
                            onChange={(e) =>
                              updateProject(index, "github", e.target.value)
                            }
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>{"Description *"}</Label>
                        <Textarea
                          placeholder={"Describe what the project does and your role..."}
                          rows={3}
                          value={project.description}
                          onChange={(e) =>
                            updateProject(index, "description", e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>{"Technologies"}</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder={"React, TypeScript, Node.js (comma separated)"}
                            value={techInput[index] || ""}
                            onChange={(e) =>
                              setTechInput((prev) => ({
                                ...prev,
                                [index]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                addTech(index)
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addTech(index)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {project.technologies.map((tech, tIdx) => (
                            <div
                              key={tIdx}
                              className="flex items-center gap-1 bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-xs font-medium"
                            >
                              {tech}
                              <button
                                type="button"
                                onClick={() => removeTech(index, tIdx)}
                                className="hover:text-destructive"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>{"Highlights"}</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder={"e.g., Handled 10K concurrent users..."}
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
                          {project.highlights?.map((highlight, hIdx) => (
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
