"use client"

import { useState } from "react"
import { SlidersHorizontal, X, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { RecruiterFilters } from "@/types"

const AVAILABLE_SKILLS = [
  "React", "TypeScript", "JavaScript", "Python", "Node.js",
  "Next.js", "Java", "C++", "SQL", "AWS",
  "Docker", "Kubernetes", "GraphQL", "Tailwind CSS", "MongoDB",
  "PostgreSQL", "Redis", "Go", "Rust", "Swift",
]

const EXPERIENCE_LEVELS = [
  "Any Experience",
  "0-1 years",
  "1-3 years",
  "3-5 years",
  "5-8 years",
  "8-12 years",
  "12+ years",
]

const EDUCATION_LEVELS = [
  "Any Education",
  "High School",
  "Associate's",
  "Bachelor's",
  "Master's",
  "PhD",
]

const RATING_OPTIONS = [
  "Any Rating",
  "4+ Stars",
  "3+ Stars",
  "2+ Stars",
  "1+ Stars",
]

interface FilterSidebarProps {
  filters: RecruiterFilters
  onFiltersChange: (filters: RecruiterFilters) => void
  isOpen: boolean
  onClose: () => void
}

export default function FilterSidebar({
  filters,
  onFiltersChange,
  isOpen,
  onClose,
}: FilterSidebarProps) {
  const [skillSearch, setSkillSearch] = useState("")

  const updateFilter = <K extends keyof RecruiterFilters>(
    key: K,
    value: RecruiterFilters[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const addSkill = (skill: string) => {
    if (!filters.skills.includes(skill)) {
      updateFilter("skills", [...filters.skills, skill])
    }
  }

  const removeSkill = (skill: string) => {
    updateFilter(
      "skills",
      filters.skills.filter((s) => s !== skill)
    )
  }

  const clearAll = () => {
    onFiltersChange({
      minATSScore: 0,
      maxATSScore: 100,
      experience: "",
      skills: [],
      location: "",
      education: "",
      resumeRating: "",
    })
  }

  const hasActiveFilters =
    filters.minATSScore > 0 ||
    filters.maxATSScore < 100 ||
    filters.experience !== "" ||
    filters.skills.length > 0 ||
    filters.location !== "" ||
    filters.education !== "" ||
    filters.resumeRating !== ""

  const filteredSkills = AVAILABLE_SKILLS.filter(
    (skill) =>
      skill.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !filters.skills.includes(skill)
  )

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-80 border-r bg-card/95 backdrop-blur-xl
          transition-transform duration-300 ease-in-out
          lg:static lg:z-auto lg:translate-x-0 lg:w-72 xl:w-80
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-violet-500" />
              <h2 className="font-semibold">Filters</h2>
              {hasActiveFilters && (
                <Badge variant="info" className="ml-1 text-[10px]">
                  Active
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={clearAll}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 lg:hidden"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <ScrollArea className="flex-1">
            <div className="space-y-5 p-5">
              {/* ATS Score Range */}
              <div>
                <Label className="mb-3 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  ATS Score Range
                </Label>
                <div className="space-y-3">
                  <Slider
                    value={[filters.minATSScore, filters.maxATSScore]}
                    onValueChange={([min, max]) => {
                      updateFilter("minATSScore", min)
                      updateFilter("maxATSScore", max)
                    }}
                    max={100}
                    min={0}
                    step={5}
                  />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="rounded-md bg-muted px-2 py-0.5 font-mono">
                      {filters.minATSScore}
                    </span>
                    <span className="text-[10px]">to</span>
                    <span className="rounded-md bg-muted px-2 py-0.5 font-mono">
                      {filters.maxATSScore}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Experience */}
              <div>
                <Label className="mb-3 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Experience
                </Label>
                <Select
                  value={filters.experience || "any"}
                  onValueChange={(v) =>
                    updateFilter("experience", v === "any" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any Experience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Experience</SelectItem>
                    {EXPERIENCE_LEVELS.filter((l) => l !== "Any Experience").map(
                      (level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Skills */}
              <div>
                <Label className="mb-3 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Skills
                </Label>
                <Input
                  placeholder="Search skills..."
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  className="mb-3"
                />
                {filters.skills.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {filters.skills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="info"
                        className="cursor-pointer gap-1 text-xs hover:bg-blue-500/20"
                        onClick={() => removeSkill(skill)}
                      >
                        {skill}
                        <X className="h-3 w-3" />
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {filteredSkills.slice(0, 12).map((skill) => (
                    <Badge
                      key={skill}
                      variant="outline"
                      className="cursor-pointer text-xs hover:bg-accent"
                      onClick={() => addSkill(skill)}
                    >
                      + {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Location */}
              <div>
                <Label className="mb-3 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Location
                </Label>
                <Input
                  placeholder="City, State, or Remote"
                  value={filters.location}
                  onChange={(e) => updateFilter("location", e.target.value)}
                />
              </div>

              <Separator />

              {/* Education */}
              <div>
                <Label className="mb-3 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Education Level
                </Label>
                <Select
                  value={filters.education || "any"}
                  onValueChange={(v) =>
                    updateFilter("education", v === "any" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any Education" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Education</SelectItem>
                    {EDUCATION_LEVELS.filter((l) => l !== "Any Education").map(
                      (level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Rating */}
              <div>
                <Label className="mb-3 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Rating
                </Label>
                <Select
                  value={filters.resumeRating || "any"}
                  onValueChange={(v) =>
                    updateFilter("resumeRating", v === "any" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Rating</SelectItem>
                    {RATING_OPTIONS.filter((r) => r !== "Any Rating").map(
                      (option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </ScrollArea>

          {hasActiveFilters && (
            <div className="border-t p-5">
              <Button
                variant="outline"
                className="w-full"
                onClick={clearAll}
              >
                <RotateCcw className="mr-2 h-3.5 w-3.5" />
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
