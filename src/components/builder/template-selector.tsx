"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Check, Star, Sparkles, X, Filter, Grid3X3, LayoutList } from "lucide-react"
import { cn } from "@/lib/utils"
import templates, { TEMPLATE_CATEGORIES, type TemplateConfig } from "@/lib/resume-templates"

interface TemplateSelectorProps {
  selected: string
  onSelect: (templateId: string) => void
}

const CATEGORIES = ["All", ...TEMPLATE_CATEGORIES]

const ATS_FILTERS = ["all", "ats-friendly", "professional", "creative", "minimal", "executive", "student"] as const

export function TemplateSelector({ selected, onSelect }: TemplateSelectorProps) {
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")
  const [atsFilter, setAtsFilter] = useState<string>("all")
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("template-favorites") || "[]")
    } catch {
      return []
    }
  })
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  const filtered = useMemo(() => {
    let result = templates

    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.includes(q))
      )
    }

    if (category !== "All") {
      result = result.filter((t) => t.category === category)
    }

    if (atsFilter !== "all") {
      result = result.filter(
        (t) =>
          t.tags.includes(atsFilter) ||
          t.category.toLowerCase() === atsFilter
      )
    }

    return result
  }, [search, category, atsFilter])

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
      localStorage.setItem("template-favorites", JSON.stringify(next))
      return next
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-sm font-medium">Choose Template</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("grid")}
            className={cn("p-1.5 rounded-md transition-colors", viewMode === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted")}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn("p-1.5 rounded-md transition-colors", viewMode === "list" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted")}
          >
            <LayoutList className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-input bg-background text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
              <X className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-medium transition-all border",
              category === cat
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:border-primary/30 hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs text-muted-foreground mr-1">Filters:</span>
        {ATS_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setAtsFilter(f === atsFilter ? "all" : f)}
            className={cn(
              "px-2 py-0.5 rounded text-[11px] font-medium transition-colors",
              atsFilter === f
                ? "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            {f === "all" ? "Clear" : f.charAt(0).toUpperCase() + f.slice(1).replace("-", " ")}
          </button>
        ))}
        <div className="text-xs text-muted-foreground ml-2">
          {filtered.length} template{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "grid" ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
          >
            {filtered.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                isSelected={selected === template.id}
                isFavorite={favorites.includes(template.id)}
                onSelect={onSelect}
                onToggleFavorite={toggleFavorite}
              />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                <p className="text-sm">No templates found. Try a different search or filter.</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-1"
          >
            {filtered.map((template) => (
              <TemplateListItem
                key={template.id}
                template={template}
                isSelected={selected === template.id}
                isFavorite={favorites.includes(template.id)}
                onSelect={onSelect}
                onToggleFavorite={toggleFavorite}
              />
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No templates found.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function TemplateCard({
  template,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
}: {
  template: TemplateConfig
  isSelected: boolean
  isFavorite: boolean
  onSelect: (id: string) => void
  onToggleFavorite: (id: string) => void
}) {
  return (
    <motion.div
      layout
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(template.id)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(template.id)
        }
      }}
      className={cn(
        "relative rounded-xl border-2 p-0 overflow-hidden text-left transition-all bg-background group cursor-pointer",
        isSelected
          ? "border-primary ring-2 ring-primary/20 shadow-lg shadow-primary/10"
          : "border-border hover:border-primary/40 hover:shadow-md"
      )}
    >
      {isSelected && (
        <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center z-10 shadow-lg">
          <Check className="h-3 w-3 text-primary-foreground" />
        </div>
      )}

      <button
        onClick={(e) => {
          e.stopPropagation()
          onToggleFavorite(template.id)
        }}
        aria-label={`Toggle favorite for ${template.name}`}
        className={cn(
          "absolute top-1.5 left-1.5 z-10 p-1 rounded-full transition-all opacity-0 group-hover:opacity-100",
          isFavorite ? "opacity-100" : ""
        )}
      >
        <Star
          className={cn(
            "h-3.5 w-3.5",
            isFavorite ? "fill-amber-400 text-amber-400" : "text-white drop-shadow-md"
          )}
        />
      </button>

      <div
        className={cn(
          "h-20 flex items-center justify-center bg-gradient-to-br",
          template.previewGradient
        )}
      >
        <div className="space-y-1.5 px-3 w-full">
          <div className="h-1.5 w-10 bg-white/60 rounded" />
          <div className="h-1 w-14 bg-white/40 rounded" />
          <div className="h-1 w-12 bg-white/40 rounded" />
          <div className="h-1 w-8 bg-white/30 rounded" />
        </div>
      </div>

      <div className="p-2.5">
        <div className="flex items-center justify-between gap-1">
          <p className="text-xs font-semibold truncate">{template.name}</p>
          {template.atsRating >= 97 && (
            <span className="shrink-0 text-[9px] font-medium text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/50 px-1 rounded">
              ATS
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <span className="text-[9px] text-muted-foreground">{template.category}</span>
          {template.featured && <Sparkles className="h-2.5 w-2.5 text-amber-500" />}
        </div>
      </div>
    </motion.div>
  )
}

function TemplateListItem({
  template,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
}: {
  template: TemplateConfig
  isSelected: boolean
  isFavorite: boolean
  onSelect: (id: string) => void
  onToggleFavorite: (id: string) => void
}) {
  return (
    <motion.div
      layout
      onClick={() => onSelect(template.id)}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(template.id)
        }
      }}
      className={cn(
        "relative w-full flex items-center gap-3 p-2.5 rounded-lg border transition-all text-left cursor-pointer",
        isSelected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/30 hover:bg-muted/50"
      )}
    >
      <div className={cn("h-10 w-12 shrink-0 rounded-md bg-gradient-to-br", template.previewGradient)} />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium">{template.name}</p>
          {template.atsRating >= 97 && (
            <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/50 px-1.5 rounded">
              Top ATS
            </span>
          )}
          {template.featured && <Sparkles className="h-3 w-3 text-amber-500" />}
        </div>
        <p className="text-xs text-muted-foreground">{template.category} • {template.description}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite(template.id)
          }}
          aria-label={`Toggle favorite for ${template.name}`}
          className="p-1 rounded-md hover:bg-muted"
        >
          <Star className={cn("h-3.5 w-3.5", isFavorite ? "fill-amber-400 text-amber-400" : "text-muted-foreground")} />
        </button>
        {isSelected && (
          <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
            <Check className="h-3 w-3 text-primary-foreground" />
          </div>
        )}
      </div>
    </motion.div>
  )
}
