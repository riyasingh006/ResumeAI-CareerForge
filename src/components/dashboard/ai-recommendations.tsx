"use client"

import { motion } from "framer-motion"
import {
  Zap,
  Target,
  BookOpen,
  Briefcase,
  TrendingUp,
  ArrowRight,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Recommendation {
  id: string
  icon: typeof Zap
  title: string
  titleParams?: Record<string, string | number>
  description: string
  descParams?: Record<string, string | number>
  priority: "high" | "medium" | "low"
  action: string
  gradient: string
}

interface AIRecommendationsProps {
  recommendations?: Recommendation[]
}

export default function AIRecommendations({
  recommendations,
}: AIRecommendationsProps) {

  const defaultRecommendations: Recommendation[] = [
    {
      id: "1",
      icon: Target,
      title: "Add missing keywords",
      description: "Your resume lacks 4 high-impact keywords found in job descriptions for your target role. Adding them could improve your ATS score by 15-20%.",
      priority: "high",
      action: "View Keywords",
      gradient: "from-red-500/20 to-orange-500/20",
    },
    {
      id: "2",
      icon: TrendingUp,
      title: "Strengthen action verbs",
      description: "Replace generic phrases like \"responsible for\" with strong action verbs such as \"architected\", \"optimized\", or \"spearheaded\".",
      priority: "high",
      action: "See Suggestions",
      gradient: "from-violet-500/20 to-purple-500/20",
    },
    {
      id: "3",
      icon: Briefcase,
      title: "Quantify achievements",
      description: "Only 2 of your 7 work experiences include metrics. Adding numbers like \"reduced load time by 40%\" makes impact tangible.",
      priority: "medium",
      action: "Fix Now",
      gradient: "from-blue-500/20 to-cyan-500/20",
    },
    {
      id: "4",
      icon: BookOpen,
      title: "Add relevant certifications",
      description: "Candidates with AWS/GCP certifications get 28% more interviews. Consider adding cloud certifications to your profile.",
      priority: "medium",
      action: "Explore",
      gradient: "from-emerald-500/20 to-teal-500/20",
    },
    {
      id: "5",
      icon: Zap,
      title: "Optimize resume length",
      description: "Your resume is 3 pages. For 5 years of experience, aim for 1-2 pages by removing outdated roles.",
      priority: "low",
      action: "Optimize",
      gradient: "from-amber-500/20 to-yellow-500/20",
    },
  ]

  const priorityConfig = {
    high: {
      label: "High",
      variant: "destructive" as const,
      dot: "bg-red-500",
    },
    medium: {
      label: "Medium",
      variant: "warning" as const,
      dot: "bg-yellow-500",
    },
    low: {
      label: "Low",
      variant: "secondary" as const,
      dot: "bg-blue-500",
    },
  }

  const items = recommendations ?? defaultRecommendations

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.65 }}
      className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
    >
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{"AI Recommendations"}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {"Personalized tips to boost your score"}
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/25">
          <Zap className="h-4 w-4 text-white" />
        </div>
      </div>

      <div className="space-y-3">
        {items.map((rec, i) => {
          const priority = priorityConfig[rec.priority]
          return (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.7 + i * 0.07 }}
              className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 transition-all duration-300 hover:border-white/20 hover:bg-white/10 dark:border-white/5 dark:hover:border-white/15"
            >
              <div
                className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity group-hover:opacity-100",
                  rec.gradient
                )}
                style={{ opacity: 0.03 }}
              />

              <div className="relative flex items-start gap-4">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br",
                    rec.gradient
                  )}
                >
                  <rec.icon className="h-5 w-5 text-foreground/80" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold">{rec.title}</p>
                    <Badge variant={priority.variant} className="text-[10px] px-1.5 py-0">
                      {priority.label}
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {rec.description}
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-xs h-8 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {rec.action}
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
