"use client"

import { useMemo } from "react"
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from "recharts"
import type { RadarDataPoint } from "@/types"

interface ResumeRadarChartProps {
  data: RadarDataPoint[]
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: RadarDataPoint }> }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-lg border border-white/20 bg-black/80 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-medium text-white">{d.category}</p>
      <p className="text-emerald-400">
        Score: <span className="font-semibold">{d.value}</span>
        <span className="text-gray-400"> / {d.fullMark}</span>
      </p>
    </div>
  )
}

export default function ResumeRadarChart({ data }: ResumeRadarChartProps) {
  const gradientId = useMemo(() => `radarGrad-${Math.random().toString(36).slice(2, 8)}`, [])

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.05} />
            </linearGradient>
            <filter id="radarGlow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <PolarGrid
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="3 3"
          />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: "#a1a1aa", fontSize: 12, fontWeight: 500 }}
            tickLine={false}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: "#52525b", fontSize: 10 }}
            tickCount={5}
            axisLine={false}
          />
          <Radar
            name="Score"
            dataKey="value"
            stroke="#8b5cf6"
            strokeWidth={2.5}
            fill={`url(#${gradientId})`}
            filter="url(#radarGlow)"
            animationDuration={1200}
            animationEasing="ease-out"
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
