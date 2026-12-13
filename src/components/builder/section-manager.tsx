"use client"

import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  GripVertical,
  Eye,
  EyeOff,
  Plus,
  X,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  Briefcase,
  GraduationCap,
  Code2,
  FolderKanban,
  Award,
  Star,
  Languages,
  BookOpen,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { SectionOrderItem, CustomSectionData } from "@/types"

const DEFAULT_SECTIONS: SectionOrderItem[] = [
  { id: "summary", type: "summary", title: "Professional Summary", visible: true },
  { id: "experience", type: "experience", title: "Work Experience", visible: true },
  { id: "education", type: "education", title: "Education", visible: true },
  { id: "skills", type: "skills", title: "Skills", visible: true },
  { id: "projects", type: "projects", title: "Projects", visible: true },
  { id: "certifications", type: "certifications", title: "Certifications", visible: true },
  { id: "achievements", type: "achievements", title: "Achievements", visible: false },
  { id: "languages", type: "languages", title: "Languages", visible: false },
  { id: "publications", type: "publications", title: "Publications", visible: false },
]

const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  summary: FileText,
  experience: Briefcase,
  education: GraduationCap,
  skills: Code2,
  projects: FolderKanban,
  certifications: Award,
  achievements: Star,
  languages: Languages,
  publications: BookOpen,
}

interface SectionManagerProps {
  sectionOrder: string[]
  onSectionOrderChange: (order: string[]) => void
  customSections: CustomSectionData[]
  onCustomSectionsChange: (sections: CustomSectionData[]) => void
}

export function SectionManager({
  sectionOrder,
  onSectionOrderChange,
  customSections,
  onCustomSectionsChange,
}: SectionManagerProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [newSectionTitle, setNewSectionTitle] = useState("")

  const allSections: (SectionOrderItem | CustomSectionData)[] = [
    ...DEFAULT_SECTIONS.map((s) => {
      const orderIdx = sectionOrder.indexOf(s.id)
      return { ...s, sortOrder: orderIdx >= 0 ? orderIdx : 999 }
    }),
    ...customSections.map((cs) => ({ ...cs, type: "custom" as const, sortOrder: sectionOrder.indexOf(cs.id) >= 0 ? sectionOrder.indexOf(cs.id) : 999 })),
  ].sort((a, b) => a.sortOrder - b.sortOrder)

  const handleDragStart = (idx: number) => setDragIdx(idx)

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault()
    if (dragIdx === null || dragIdx === idx) return
    const items = [...allSections]
    const [moved] = items.splice(dragIdx, 1)
    items.splice(idx, 0, moved)
    setDragIdx(idx)
    onSectionOrderChange(items.map((i) => i.id))
  }

  const handleDragEnd = () => setDragIdx(null)

  const toggleVisibility = (id: string) => {
    const target = allSections.find((s) => s.id === id)
    if (!target) return
    if ("type" in target && (target as SectionOrderItem).type !== "custom") {
      const updated = DEFAULT_SECTIONS.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
      onSectionOrderChange(updated.filter((s) => s.visible).map((s) => s.id))
    } else {
      onCustomSectionsChange(
        customSections.map((cs) => (cs.id === id ? { ...cs, visible: !cs.visible } : cs))
      )
    }
  }

  const removeCustomSection = (id: string) => {
    onCustomSectionsChange(customSections.filter((cs) => cs.id !== id))
    onSectionOrderChange(sectionOrder.filter((s) => s !== id))
  }

  const addCustomSection = () => {
    if (!newSectionTitle.trim()) return
    const id = `custom-${Date.now()}`
    const newSection: CustomSectionData = {
      id,
      title: newSectionTitle.trim(),
      items: [],
      order: allSections.length,
      visible: true,
    }
    onCustomSectionsChange([...customSections, newSection])
    onSectionOrderChange([...sectionOrder, id])
    setNewSectionTitle("")
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Section Order</h3>
      <p className="text-[11px] text-muted-foreground">Drag to reorder, click to toggle visibility</p>

      <div className="space-y-1">
        <AnimatePresence>
          {allSections.map((section, idx) => {
            const Icon = "type" in section && SECTION_ICONS[section.type]
              ? SECTION_ICONS[section.type]
              : Sparkles
            const isVisible = section.visible
            const isCustom = "type" in section && (section as SectionOrderItem).type === "custom"
            return (
              <motion.div
                key={section.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                transition={{ duration: 0.15 }}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={handleDragEnd}
                className={cn(
                  "flex items-center gap-2 p-2 rounded-lg border transition-all",
                  dragIdx === idx ? "opacity-50 border-primary shadow-md" : "border-border",
                  isVisible ? "bg-background" : "bg-muted/50 opacity-60"
                )}
              >
                <div className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground">
                  <GripVertical className="h-3.5 w-3.5" />
                </div>
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className={cn("text-xs flex-1", !isVisible && "line-through")}>{section.title}</span>
                <button
                  onClick={() => toggleVisibility(section.id)}
                  className="p-1 rounded hover:bg-muted transition-colors"
                  title={isVisible ? "Hide section" : "Show section"}
                >
                  {isVisible ? <Eye className="h-3 w-3 text-muted-foreground" /> : <EyeOff className="h-3 w-3 text-muted-foreground" />}
                </button>
                {isCustom && (
                  <button
                    onClick={() => removeCustomSection(section.id)}
                    className="p-1 rounded hover:bg-destructive/10 transition-colors"
                    title="Remove section"
                  >
                    <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                  </button>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      <div className="pt-2 border-t border-border">
        <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Add Custom Section</p>
        <div className="flex items-center gap-2">
          <input
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCustomSection()}
            placeholder="Section name..."
            className="flex-1 h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus:border-primary/50"
          />
          <button
            onClick={addCustomSection}
            disabled={!newSectionTitle.trim()}
            className="h-8 px-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export { DEFAULT_SECTIONS }
