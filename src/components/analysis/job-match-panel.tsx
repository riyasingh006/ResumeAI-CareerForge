"use client"

import { motion } from "framer-motion"
import {
  Target,
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  BarChart3,
  Zap,
  ListChecks,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { CircularScore } from "./circular-score"
import type { JobMatch, KeywordDensity } from "@/types"

interface JobMatchPanelProps {
  match: JobMatch
}

function getImportanceColor(importance: KeywordDensity["importance"]): string {
  switch (importance) {
    case "high":
      return "#ef4444"
    case "medium":
      return "#eab308"
    case "low":
      return "#6b7280"
  }
}

export function JobMatchPanel({ match }: JobMatchPanelProps) {

  const chartData = match.keywordDensity.slice(0, 12).map((kd) => ({
    name: kd.keyword.length > 12 ? kd.keyword.slice(0, 10) + "..." : kd.keyword,
    fullName: kd.keyword,
    count: kd.count,
    importance: kd.importance,
  }))

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <Target className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">{"Job Match Analysis"}</h3>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-md bg-gradient-to-br from-card to-muted/20">
            <CardContent className="flex flex-col items-center p-6">
              <CircularScore
                score={match.matchPercentage}
                label={"Job Match"}
                size={140}
                strokeWidth={10}
              />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-md bg-gradient-to-br from-card to-muted/20">
            <CardContent className="flex flex-col items-center p-6">
              <CircularScore
                score={match.atsCompatibility}
                label={"ATS Compatibility"}
                size={140}
                strokeWidth={10}
              />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-md bg-gradient-to-br from-card to-muted/20">
            <CardContent className="flex flex-col items-center p-6">
              <CircularScore
                score={match.interviewProbability}
                label={"Interview Probability"}
                size={140}
                strokeWidth={10}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Separator />

      {match.missingKeywords.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <AlertCircle className="h-4 w-4 text-orange-500" />
            {"Missing Keywords"}
          </h4>
          <div className="flex flex-wrap gap-2">
            {match.missingKeywords.map((kw, i) => (
              <motion.div
                key={kw}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.03 }}
              >
                <Badge variant="destructive" className="text-xs">
                  {kw}
                </Badge>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {match.missingSkills.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-3"
        >
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <Zap className="h-4 w-4 text-yellow-500" />
            {"Missing Skills"}
          </h4>
          <div className="flex flex-wrap gap-2">
            {match.missingSkills.map((skill, i) => (
              <motion.div
                key={skill}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + i * 0.03 }}
              >
                <Badge variant="warning" className="text-xs">
                  {skill}
                </Badge>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-3"
        >
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <BarChart3 className="h-4 w-4 text-blue-500" />
            {"Keyword Density"}
          </h4>
          <div className="rounded-xl border bg-card p-4">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <RechartsTooltip
                  content={({ active, payload }) => {
                    if (active && payload?.length) {
                      const data = payload[0].payload as (typeof chartData)[0]
                      return (
                        <div className="rounded-lg border bg-background p-2 shadow-lg">
                          <p className="text-sm font-medium">{data.fullName}</p>
                          <p className="text-xs text-muted-foreground">
                            {"Count"}: {data.count} | {"Importance"}: {data.importance}
                          </p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getImportanceColor(entry.importance)}
                      opacity={0.85}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="space-y-3"
      >
        <h4 className="flex items-center gap-2 text-sm font-semibold">
          <TrendingUp className="h-4 w-4 text-emerald-500" />
          {"AI Suggestions"}
        </h4>
        <ul className="space-y-2">
          {match.suggestions.map((suggestion, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 + i * 0.05 }}
              className="flex items-start gap-2 text-sm"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
              <span className="text-muted-foreground">{suggestion}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>

      {match.improvementPlan.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="space-y-3"
        >
          <h4 className="flex items-center gap-2 text-sm font-semibold">
            <ListChecks className="h-4 w-4 text-primary" />
            {"Improvement Plan"}
          </h4>
          <div className="space-y-3">
            {match.improvementPlan.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 + i * 0.05 }}
                className="flex items-start gap-3 rounded-lg border bg-card p-3"
              >
                <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </div>
                <p className="text-sm text-muted-foreground">{step}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
