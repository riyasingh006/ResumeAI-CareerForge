"use client"

import { cn } from "@/lib/utils"

interface SkillGapItem {
  name: string
  current: number
  required: number
}

interface HeatmapChartProps {
  skills: SkillGapItem[]
}

const LEVELS = [
  { label: "Beginner", min: 0 },
  { label: "Elementary", min: 20 },
  { label: "Intermediate", min: 40 },
  { label: "Advanced", min: 60 },
  { label: "Expert", min: 80 },
]

function getCellColor(current: number, required: number): string {
  const gap = required - current
  if (gap <= 0) return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
  if (gap <= 15) return "bg-emerald-500/10 text-emerald-500/70 border-emerald-500/15"
  if (gap <= 30) return "bg-yellow-500/15 text-yellow-400 border-yellow-500/25"
  if (gap <= 50) return "bg-orange-500/15 text-orange-400 border-orange-500/25"
  return "bg-red-500/15 text-red-400 border-red-500/25"
}

function getCellBg(level: number): string {
  if (level >= 80) return "bg-emerald-500/25"
  if (level >= 60) return "bg-emerald-500/18"
  if (level >= 40) return "bg-emerald-500/12"
  if (level >= 20) return "bg-emerald-500/7"
  return "bg-emerald-500/3"
}

export default function HeatmapChart({ skills }: HeatmapChartProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="p-2 text-left font-medium text-muted-foreground">
              Skill
            </th>
            {LEVELS.map((l) => (
              <th
                key={l.label}
                className="p-2 text-center font-medium text-muted-foreground"
              >
                {l.label}
              </th>
            ))}
            <th className="p-2 text-center font-medium text-muted-foreground">
              Gap
            </th>
          </tr>
        </thead>
        <tbody>
          {skills.map((skill) => {
            const gap = skill.required - skill.current
            return (
              <tr
                key={skill.name}
                className="border-t border-white/5 transition-colors hover:bg-white/[0.02]"
              >
                <td className="p-2 font-medium text-foreground">
                  {skill.name}
                </td>
                {LEVELS.map((level, i) => {
                  const nextMin = LEVELS[i + 1]?.min ?? 100
                  const inRange =
                    skill.current >= level.min && skill.current < nextMin
                  const requiredInRange =
                    skill.required >= level.min && skill.required < nextMin

                  return (
                    <td
                      key={level.label}
                      className={cn(
                        "p-2 text-center",
                        inRange && getCellBg(skill.current),
                        requiredInRange &&
                          "ring-1 ring-inset ring-purple-500/40"
                      )}
                    >
                      {inRange && (
                        <span className="text-xs font-semibold text-emerald-400">
                          {skill.current}
                        </span>
                      )}
                      {requiredInRange && !inRange && (
                        <span className="text-xs text-purple-400">
                          ↳ {skill.required}
                        </span>
                      )}
                    </td>
                  )
                })}
                <td
                  className={cn(
                    "p-2 text-center text-xs font-semibold border border-white/5 rounded",
                    getCellColor(skill.current, skill.required)
                  )}
                >
                  {gap > 0 ? `-${gap}` : "✓"}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
