"use client"

import { useMemo } from "react"
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  type PieLabelRenderProps,
} from "recharts"

interface PieChartProps {
  data: { name: string; value: number }[]
}

const COLORS = [
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#3b82f6",
]

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { percent: number } }> }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="rounded-lg border border-white/20 bg-black/80 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="font-medium text-white">{d.name}</p>
      <p className="text-cyan-400">
        Value: <span className="font-semibold">{d.value}</span>
      </p>
      <p className="text-gray-400">
        {(d.payload.percent * 100).toFixed(1)}%
      </p>
    </div>
  )
}

const RADIAN = Math.PI / 180

function renderLabel(props: PieLabelRenderProps) {
  const cx = Number(props.cx ?? 0)
  const cy = Number(props.cy ?? 0)
  const midAngle = Number(props.midAngle ?? 0)
  const innerRadius = Number(props.innerRadius ?? 0)
  const outerRadius = Number(props.outerRadius ?? 0)
  const name = String(props.name ?? "")
  const percent = Number(props.percent ?? 0)
  if (percent < 0.05) return null
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text
      x={x}
      y={y}
      fill="#fff"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={11}
      fontWeight={600}
    >
      {name.length > 8 ? `${name.slice(0, 7)}…` : name}
    </text>
  )
}

export default function ResumePieChart({ data }: PieChartProps) {
  const total = useMemo(() => data.reduce((a, b) => a + b.value, 0), [data])

  const enriched = useMemo(
    () =>
      data.map((d) => ({
        ...d,
        percent: total > 0 ? d.value / total : 0,
      })),
    [data, total]
  )

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <defs>
            {COLORS.map((color, i) => (
              <linearGradient key={i} id={`pieGrad-${i}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={1} />
                <stop offset="100%" stopColor={color} stopOpacity={0.6} />
              </linearGradient>
            ))}
          </defs>
          <Pie
            data={enriched}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={110}
            paddingAngle={3}
            dataKey="value"
            label={renderLabel}
            labelLine={false}
            animationBegin={0}
            animationDuration={1000}
            animationEasing="ease-out"
            stroke="rgba(0,0,0,0.3)"
            strokeWidth={2}
          >
            {enriched.map((_, i) => (
              <Cell
                key={`cell-${i}`}
                fill={`url(#pieGrad-${i % COLORS.length})`}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
