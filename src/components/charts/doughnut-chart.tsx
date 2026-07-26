"use client"

import { useMemo } from "react"
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts"

interface DoughnutChartProps {
  distribution: { name: string; value: number }[]
}

const SEGMENT_COLORS: Record<string, [string, string]> = {
  Excellent: ["#10b981", "#34d399"],
  Good: ["#3b82f6", "#60a5fa"],
  Fair: ["#f59e0b", "#fbbf24"],
  "Needs Work": ["#f97316", "#fb923c"],
  Poor: ["#ef4444", "#f87171"],
}

function getColor(name: string, idx: number): [string, string] {
  return SEGMENT_COLORS[name] ?? ["#8b5cf6", "#a78bfa"]
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="rounded-lg border border-white/20 bg-black/80 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-medium text-white">{d.name}</p>
      <p className="text-cyan-400">
        Count: <span className="font-semibold">{d.value}</span>
      </p>
    </div>
  )
}

export default function DoughnutChart({ distribution }: DoughnutChartProps) {
  const ids = useMemo(
    () => distribution.map(() => `doughnut-${Math.random().toString(36).slice(2, 8)}`),
    [distribution]
  )

  return (
    <div className="relative h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <defs>
            {distribution.map((d, i) => {
              const [c1, c2] = getColor(d.name, i)
              return (
                <linearGradient key={i} id={ids[i]} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={c1} stopOpacity={1} />
                  <stop offset="100%" stopColor={c2} stopOpacity={0.8} />
                </linearGradient>
              )
            })}
          </defs>
          <Pie
            data={distribution}
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={120}
            paddingAngle={4}
            dataKey="value"
            stroke="rgba(0,0,0,0.4)"
            strokeWidth={2}
            animationBegin={0}
            animationDuration={1200}
            animationEasing="ease-out"
          >
            {distribution.map((d, i) => (
              <Cell
                key={`cell-${i}`}
                fill={`url(#${ids[i]})`}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-bold text-foreground">
            {distribution.reduce((a, b) => a + b.value, 0)}
          </p>
          <p className="text-xs text-muted-foreground">Resumes</p>
        </div>
      </div>
    </div>
  )
}
