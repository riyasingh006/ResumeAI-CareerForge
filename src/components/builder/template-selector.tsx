"use client"

import { motion } from "framer-motion"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface TemplateOption {
  id: "professional" | "modern" | "creative"
  name: string
  description: string
  colors: string
  preview: string
}

const templates: TemplateOption[] = [
  {
    id: "professional",
    name: "Professional",
    description: "Clean and traditional design",
    colors: "from-blue-600 to-blue-800",
    preview: "bg-blue-50 border-blue-200",
  },
  {
    id: "modern",
    name: "Modern",
    description: "Sleek and contemporary style",
    colors: "from-purple-600 to-violet-800",
    preview: "bg-purple-50 border-purple-200",
  },
  {
    id: "creative",
    name: "Creative",
    description: "Bold and eye-catching layout",
    colors: "from-amber-500 via-rose-500 to-purple-600",
    preview: "bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50 border-rose-200",
  },
]

interface TemplateSelectorProps {
  selected: "professional" | "modern" | "creative"
  onSelect: (template: "professional" | "modern" | "creative") => void
}

export function TemplateSelector({ selected, onSelect }: TemplateSelectorProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Template Style</h3>
      <div className="grid grid-cols-3 gap-3">
        {templates.map((template) => {
          const isSelected = selected === template.id
          return (
            <motion.button
              key={template.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(template.id)}
              className={cn(
                "relative rounded-lg border-2 p-3 text-left transition-all",
                isSelected
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-border hover:border-primary/50"
              )}
            >
              {isSelected && (
                <div className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                  <Check className="h-3 w-3 text-primary-foreground" />
                </div>
              )}

              <div
                className={cn(
                  "h-16 rounded-md border mb-2 flex items-center justify-center bg-gradient-to-br",
                  template.colors
                )}
              >
                <div className="space-y-1 px-3 w-full">
                  <div className="h-1.5 w-8 bg-white/60 rounded" />
                  <div className="h-1 w-12 bg-white/40 rounded" />
                  <div className="h-1 w-10 bg-white/40 rounded" />
                </div>
              </div>

              <p className="text-sm font-medium">{template.name}</p>
              <p className="text-xs text-muted-foreground">{template.description}</p>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
