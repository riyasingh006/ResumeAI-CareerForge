"use client"

import { motion } from "framer-motion"
import {
  Users,
  FileText,
  BarChart3,
  Activity,
  DollarSign,
  Zap,
  TrendingUp,
  TrendingDown,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatCard {
  title: string
  value: string
  change: number
  changeLabel: string
  icon: React.ElementType
  gradient: string
  iconBg: string
}

const stats: StatCard[] = [
  {
    title: "Total Users",
    value: "12,847",
    change: 12.5,
    changeLabel: "vs last month",
    icon: Users,
    gradient: "from-violet-500 to-purple-600",
    iconBg: "bg-violet-500/10",
  },
  {
    title: "Resumes Analyzed",
    value: "34,291",
    change: 8.3,
    changeLabel: "vs last month",
    icon: FileText,
    gradient: "from-blue-500 to-indigo-600",
    iconBg: "bg-blue-500/10",
  },
  {
    title: "AI Analyses",
    value: "89,456",
    change: 15.2,
    changeLabel: "vs last month",
    icon: BarChart3,
    gradient: "from-emerald-500 to-teal-600",
    iconBg: "bg-emerald-500/10",
  },
  {
    title: "DAU",
    value: "2,134",
    change: 5.7,
    changeLabel: "vs yesterday",
    icon: Activity,
    gradient: "from-amber-500 to-orange-600",
    iconBg: "bg-amber-500/10",
  },
  {
    title: "Revenue",
    value: "$48,920",
    change: 22.1,
    changeLabel: "vs last month",
    icon: DollarSign,
    gradient: "from-pink-500 to-rose-600",
    iconBg: "bg-pink-500/10",
  },
  {
    title: "API Calls",
    value: "1.2M",
    change: -3.2,
    changeLabel: "vs last week",
    icon: Zap,
    gradient: "from-cyan-500 to-sky-600",
    iconBg: "bg-cyan-500/10",
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export default function StatsOverview() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {stats.map((stat) => {
        const isPositive = stat.change >= 0
        return (
          <motion.div key={stat.title} variants={itemVariants}>
            <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg">
              <div
                className={cn(
                  "absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100",
                  stat.gradient
                )}
              />
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold tracking-tight">
                      {stat.value}
                    </p>
                    <div className="flex items-center gap-1.5">
                      {isPositive ? (
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                      )}
                      <span
                        className={cn(
                          "text-xs font-medium",
                          isPositive ? "text-emerald-500" : "text-red-500"
                        )}
                      >
                        {isPositive ? "+" : ""}
                        {stat.change}%
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {stat.changeLabel}
                      </span>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-xl",
                      stat.iconBg
                    )}
                  >
                    <stat.icon className="h-6 w-6 text-foreground/70" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </motion.div>
  )
}
