"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Type,
  Palette,
  Columns,
  ChevronDown,
  Check,
  RotateCcw,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { TemplateConfig } from "@/lib/resume-templates"
import { FONT_PRESETS } from "@/lib/resume-templates"

interface DesignPanelProps {
  template: TemplateConfig
  fontFamily: string
  fontSize: number
  lineHeight: number
  letterSpacing: number
  sectionSpacing: number
  primaryColor: string
  headerStyle: string
  sectionStyle: string
  skillStyle: string
  experienceLayout: string
  educationLayout: string
  projectLayout: string
  certificationLayout: string
  layout: string
  onFontFamilyChange: (v: string) => void
  onFontSizeChange: (v: number) => void
  onLineHeightChange: (v: number) => void
  onLetterSpacingChange: (v: number) => void
  onSectionSpacingChange: (v: number) => void
  onPrimaryColorChange: (v: string) => void
  onHeaderStyleChange: (v: string) => void
  onSectionStyleChange: (v: string) => void
  onSkillStyleChange: (v: string) => void
  onExperienceLayoutChange: (v: string) => void
  onEducationLayoutChange: (v: string) => void
  onProjectLayoutChange: (v: string) => void
  onCertificationLayoutChange: (v: string) => void
  onLayoutChange: (v: string) => void
}

const FONT_OPTIONS = [
  { id: "inter", name: "Inter" },
  { id: "poppins", name: "Poppins" },
  { id: "manrope", name: "Manrope" },
  { id: "roboto", name: "Roboto" },
  { id: "lato", name: "Lato" },
  { id: "montserrat", name: "Montserrat" },
  { id: "opensans", name: "Open Sans" },
  { id: "nunito", name: "Nunito" },
  { id: "playfair", name: "Playfair Display" },
  { id: "merriweather", name: "Merriweather" },
  { id: "georgia", name: "Georgia" },
  { id: "times", name: "Times New Roman" },
  { id: "librebaskerville", name: "Libre Baskerville" },
  { id: "spacegrotesk", name: "Space Grotesk" },
  { id: "ibmplexsans", name: "IBM Plex Sans" },
]

const COLOR_THEMES = [
  { name: "Purple", color: "#7c3aed" },
  { name: "Blue", color: "#2563eb" },
  { name: "Green", color: "#059669" },
  { name: "Teal", color: "#0d9488" },
  { name: "Orange", color: "#ea580c" },
  { name: "Red", color: "#dc2626" },
  { name: "Black", color: "#1f2937" },
  { name: "Grey", color: "#6b7280" },
  { name: "Navy", color: "#1e3a8a" },
  { name: "Emerald", color: "#047857" },
  { name: "Rose", color: "#be185d" },
  { name: "Gold", color: "#b8860b" },
]

const HEADER_STYLES = [
  { id: "left", name: "Left" },
  { id: "centered", name: "Centered" },
  { id: "split", name: "Split" },
  { id: "gradient", name: "Gradient" },
  { id: "minimal", name: "Minimal" },
  { id: "banner", name: "Banner" },
  { id: "executive", name: "Executive" },
  { id: "icon", name: "Icon" },
]

const SECTION_STYLES = [
  { id: "dividers", name: "Dividers" },
  { id: "timeline", name: "Timeline" },
  { id: "cards", name: "Cards" },
  { id: "minimal", name: "Minimal" },
  { id: "blocks", name: "Blocks" },
  { id: "left-border", name: "Left Border" },
  { id: "colored-strip", name: "Colored Strip" },
  { id: "icons", name: "Icons" },
  { id: "simple-lines", name: "Simple Lines" },
  { id: "gold-accent", name: "Gold Accent" },
]

const SKILL_STYLES = [
  { id: "badges", name: "Badges" },
  { id: "tags", name: "Tags" },
  { id: "pills", name: "Pills" },
  { id: "progress-bars", name: "Progress" },
  { id: "circular", name: "Circular" },
  { id: "percentage", name: "Percentage" },
  { id: "star-rating", name: "Stars" },
  { id: "dot-rating", name: "Dots" },
  { id: "grouped", name: "Grouped" },
  { id: "columns", name: "Columns" },
]

const EXP_LAYOUTS = [
  { id: "classic", name: "Classic" },
  { id: "timeline", name: "Timeline" },
  { id: "cards", name: "Cards" },
  { id: "company-left", name: "Company Left" },
  { id: "company-right", name: "Company Right" },
  { id: "modern-blocks", name: "Modern Blocks" },
  { id: "compact", name: "Compact" },
]

const EDU_LAYOUTS = [
  { id: "simple", name: "Simple" },
  { id: "timeline", name: "Timeline" },
  { id: "cards", name: "Cards" },
  { id: "university-style", name: "University" },
  { id: "modern", name: "Modern" },
  { id: "compact", name: "Compact" },
]

const PROJ_LAYOUTS = [
  { id: "cards", name: "Cards" },
  { id: "grid", name: "Grid" },
  { id: "timeline", name: "Timeline" },
  { id: "minimal", name: "Minimal" },
  { id: "featured", name: "Featured" },
]

const CERT_LAYOUTS = [
  { id: "minimal", name: "Minimal" },
  { id: "timeline", name: "Timeline" },
  { id: "grid", name: "Grid" },
  { id: "cards", name: "Cards" },
  { id: "icon-list", name: "Icon List" },
]

const LAYOUT_OPTIONS = [
  { id: "single-column", name: "Single Column" },
  { id: "two-column", name: "Two Column" },
  { id: "sidebar-left", name: "Sidebar Left" },
]

function Section({ title, icon: Icon, children, defaultOpen = false }: { title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-border pb-3 last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-2 text-sm font-medium text-foreground"
      >
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          {title}
        </div>
        <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.15 }} className="space-y-2 pt-1">{children}</motion.div>}
    </div>
  )
}

function OptionPills({ options, selected, onSelect }: { options: { id: string; name: string }[]; selected: string; onSelect: (id: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onSelect(opt.id)}
          className={cn(
            "px-2 py-1 rounded-md text-[11px] font-medium transition-all border",
            selected === opt.id
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-background text-muted-foreground border-border hover:border-primary/30 hover:text-foreground"
          )}
        >
          {opt.name}
        </button>
      ))}
    </div>
  )
}

export function DesignPanel(props: DesignPanelProps) {
  const [customColor, setCustomColor] = useState(props.primaryColor)

  const resetToTemplate = () => {
    props.onFontFamilyChange(props.template.font.family)
    props.onFontSizeChange(10)
    props.onLineHeightChange(1.5)
    props.onLetterSpacingChange(0)
    props.onSectionSpacingChange(5)
    props.onPrimaryColorChange(props.template.colors.primary)
    setCustomColor(props.template.colors.primary)
    props.onHeaderStyleChange(props.template.headerStyle)
    props.onSectionStyleChange(props.template.sectionStyle)
    props.onSkillStyleChange(props.template.skillStyle)
    props.onExperienceLayoutChange(props.template.experienceLayout)
    props.onEducationLayoutChange(props.template.educationLayout)
    props.onProjectLayoutChange(props.template.projectLayout)
    props.onCertificationLayoutChange(props.template.certificationLayout)
    props.onLayoutChange(props.template.layout)
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium">Design Controls</h3>
        <button
          onClick={resetToTemplate}
          className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className="max-h-[400px] overflow-y-auto pr-1 space-y-0 divide-y divide-border">
        <Section title="Font Family" icon={Type} defaultOpen>
          <select
            value={props.fontFamily}
            onChange={(e) => props.onFontFamilyChange(e.target.value)}
            className="w-full h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus:border-primary/50"
            style={{ fontFamily: FONT_PRESETS[props.fontFamily] || "'Inter', sans-serif" }}
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id} style={{ fontFamily: FONT_PRESETS[f.id] }}>
                {f.name}
              </option>
            ))}
          </select>
        </Section>

        <Section title="Font Size & Spacing" icon={Type}>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">Font Size: {props.fontSize}pt</span>
              <input
                type="range"
                min={8}
                max={14}
                step={0.5}
                value={props.fontSize}
                onChange={(e) => props.onFontSizeChange(parseFloat(e.target.value))}
                className="w-32 h-1.5 accent-primary"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">Line Height: {props.lineHeight}</span>
              <input
                type="range"
                min={1}
                max={2}
                step={0.1}
                value={props.lineHeight}
                onChange={(e) => props.onLineHeightChange(parseFloat(e.target.value))}
                className="w-32 h-1.5 accent-primary"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">Letter Spacing: {props.letterSpacing}px</span>
              <input
                type="range"
                min={0}
                max={3}
                step={0.5}
                value={props.letterSpacing}
                onChange={(e) => props.onLetterSpacingChange(parseFloat(e.target.value))}
                className="w-32 h-1.5 accent-primary"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">Section Spacing: {props.sectionSpacing}</span>
              <input
                type="range"
                min={2}
                max={8}
                step={1}
                value={props.sectionSpacing}
                onChange={(e) => props.onSectionSpacingChange(parseInt(e.target.value))}
                className="w-32 h-1.5 accent-primary"
              />
            </div>
          </div>
        </Section>

        <Section title="Color Theme" icon={Palette} defaultOpen>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {COLOR_THEMES.map((theme) => (
                <button
                  key={theme.color}
                  onClick={() => {
                    props.onPrimaryColorChange(theme.color)
                    setCustomColor(theme.color)
                  }}
                  className={cn(
                    "h-6 w-6 rounded-full border-2 transition-all",
                    props.primaryColor === theme.color ? "border-foreground scale-110" : "border-transparent hover:scale-110"
                  )}
                  style={{ backgroundColor: theme.color }}
                  title={theme.name}
                >
                  {props.primaryColor === theme.color && <Check className="h-3 w-3 mx-auto text-white drop-shadow-md" />}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground">Custom:</span>
              <input
                type="color"
                value={customColor}
                onChange={(e) => {
                  setCustomColor(e.target.value)
                  props.onPrimaryColorChange(e.target.value)
                }}
                className="h-7 w-7 rounded cursor-pointer border border-input"
              />
              <span className="text-[10px] text-muted-foreground font-mono">{customColor}</span>
            </div>
          </div>
        </Section>

        <Section title="Header Style" icon={Type}>
          <OptionPills options={HEADER_STYLES} selected={props.headerStyle} onSelect={props.onHeaderStyleChange} />
        </Section>

        <Section title="Section Style" icon={Type}>
          <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto">
            <OptionPills options={SECTION_STYLES} selected={props.sectionStyle} onSelect={props.onSectionStyleChange} />
          </div>
        </Section>

        <Section title="Skill Style" icon={Type}>
          <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto">
            <OptionPills options={SKILL_STYLES} selected={props.skillStyle} onSelect={props.onSkillStyleChange} />
          </div>
        </Section>

        <Section title="Experience Layout" icon={Type}>
          <OptionPills options={EXP_LAYOUTS} selected={props.experienceLayout} onSelect={props.onExperienceLayoutChange} />
        </Section>

        <Section title="Education Layout" icon={Type}>
          <OptionPills options={EDU_LAYOUTS} selected={props.educationLayout} onSelect={props.onEducationLayoutChange} />
        </Section>

        <Section title="Project Layout" icon={Type}>
          <OptionPills options={PROJ_LAYOUTS} selected={props.projectLayout} onSelect={props.onProjectLayoutChange} />
        </Section>

        <Section title="Certification Layout" icon={Type}>
          <OptionPills options={CERT_LAYOUTS} selected={props.certificationLayout} onSelect={props.onCertificationLayoutChange} />
        </Section>

        <Section title="Page Layout" icon={Columns}>
          <OptionPills options={LAYOUT_OPTIONS} selected={props.layout} onSelect={props.onLayoutChange} />
        </Section>
      </div>
    </div>
  )
}
