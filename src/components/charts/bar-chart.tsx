"use client"

import { useMemo } from "react"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts"

interface SkillBarChartProps {
  data: { name: string; level: number }[]
}

const GRADIENT_PAIRS: [string, string][] = [
  ["#8b5cf6", "#a78bfa"],
  ["#06b6d4", "#22d3ee"],
  ["#10b981", "#34d399"],
  ["#f59e0b", "#fbbf24"],
  ["#ef4444", "#f87171"],
  ["#ec4899", "#f472b6"],
  ["#3b82f6", "#60a5fa"],
  ["#14b8a6", "#5eead4"],
  ["#f97316", "#fb923c"],
  ["#6366f1", "#818cf8"],
  ["#84cc16", "#a3e635"],
  ["#e11d48", "#fb7185"],
]

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="rounded-lg border border-white/20 bg-black/80 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-medium text-white">{d.name}</p>
      <p className="text-purple-400">
        Level: <span className="font-semibold">{d.value}%</span>
      </p>
    </div>
  )
}

export default function SkillBarChart({ data }: SkillBarChartProps) {
  const gradientIds = useMemo(
    () => data.map(() => `barGrad-${Math.random().toString(36).slice(2, 8)}`),
    [data]
  )

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
          barCategoryGap="20%"
        >
          <defs>
            {data.map((_, i) => {
              const [c1, c2] = GRADIENT_PAIRS[i % GRADIENT_PAIRS.length]
              return (
                <linearGradient key={i} id={gradientIds[i]} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={c1} stopOpacity={1} />
                  <stop offset="100%" stopColor={c2} stopOpacity={0.8} />
                </linearGradient>
              )
            })}
          </defs>
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fill: "#71717a", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            tick={{ fill: "#d4d4d8", fontSize: 12, fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "rgba(255,255,255,0.03)" }}
          />
          <Bar
            dataKey="level"
            radius={[0, 6, 6, 0]}
            animationDuration={1000}
            animationEasing="ease-out"
          >
            {data.map((_, i) => (
              <Cell
                key={`cell-${i}`}
                fill={`url(#${gradientIds[i]})`}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
