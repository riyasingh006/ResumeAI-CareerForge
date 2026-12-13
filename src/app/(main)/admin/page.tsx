"use client"

import { useState } from "react"
import {
  Shield,
  Server,
  Activity,
  Clock,
  Cpu,
  HardDrive,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Globe,
  Database,
  RefreshCw,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import StatsOverview from "@/components/admin/stats-overview"
import UserManagement from "@/components/admin/user-management"

const RECENT_ACTIVITIES = [
  {
    id: "1",
    type: "user_signup" as const,
    message: "New user registered: emily@data.com",
    time: "2 minutes ago",
    icon: CheckCircle,
    color: "text-emerald-500",
  },
  {
    id: "2",
    type: "resume_upload" as const,
    message: "Resume uploaded by John Candidate",
    time: "5 minutes ago",
    icon: Activity,
    color: "text-blue-500",
  },
  {
    id: "3",
    type: "payment" as const,
    message: "Pro subscription purchased: $29/mo",
    time: "12 minutes ago",
    icon: CheckCircle,
    color: "text-emerald-500",
  },
  {
    id: "4",
    type: "api_error" as const,
    message: "OpenAI API rate limit warning",
    time: "18 minutes ago",
    icon: AlertTriangle,
    color: "text-amber-500",
  },
  {
    id: "5",
    type: "admin_action" as const,
    message: "User banned: spam-account@test.com",
    time: "30 minutes ago",
    icon: XCircle,
    color: "text-red-500",
  },
  {
    id: "6",
    type: "user_signup" as const,
    message: "New recruiter account: hiring@techcorp.com",
    time: "45 minutes ago",
    icon: CheckCircle,
    color: "text-emerald-500",
  },
  {
    id: "7",
    type: "resume_upload" as const,
    message: "Batch upload: 15 resumes processed",
    time: "1 hour ago",
    icon: Activity,
    color: "text-blue-500",
  },
  {
    id: "8",
    type: "system" as const,
    message: "System backup completed successfully",
    time: "2 hours ago",
    icon: CheckCircle,
    color: "text-emerald-500",
  },
]

const HEALTH_ITEMS = [
  {
    name: "API Server",
    status: "operational" as const,
    latency: "42ms",
    uptime: "99.98%",
    icon: Server,
  },
  {
    name: "Database",
    status: "operational" as const,
    latency: "8ms",
    uptime: "99.99%",
    icon: Database,
  },
  {
    name: "OpenAI API",
    status: "operational" as const,
    latency: "1.2s",
    uptime: "99.90%",
    icon: Cpu,
  },
  {
    name: "File Storage",
    status: "operational" as const,
    latency: "15ms",
    uptime: "99.97%",
    icon: HardDrive,
  },
  {
    name: "CDN",
    status: "degraded" as const,
    latency: "89ms",
    uptime: "99.50%",
    icon: Globe,
  },
  {
    name: "Email Service",
    status: "operational" as const,
    latency: "200ms",
    uptime: "99.85%",
    icon: Activity,
  },
]

export default function AdminPage() {
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 2000)
  }

  const statusLabels: Record<string, string> = {
    operational: "Operational",
    degraded: "Degraded",
    down: "Down",
  }

  const statusConfig = {
    operational: {
      label: "Operational",
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      dot: "bg-emerald-500",
    },
    degraded: {
      label: "Degraded",
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      dot: "bg-amber-500",
    },
    down: {
      label: "Down",
      color: "text-red-500",
      bg: "bg-red-500/10",
      dot: "bg-red-500",
    },
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-orange-600">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{"Admin Panel"}</h1>
            <p className="text-sm text-muted-foreground">
              {"Platform management and monitoring"}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
          {"Refresh"}
        </Button>
      </div>

      <StatsOverview />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <UserManagement />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4 text-violet-500" />
                {"Recent Activity"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-80">
                <div className="space-y-0">
                  {RECENT_ACTIVITIES.map((activity) => {
                    const Icon = activity.icon
                    return (
                      <div
                        key={activity.id}
                        className="flex items-start gap-3 border-b px-4 py-3 last:border-b-0"
                      >
                        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${activity.color}`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm">{activity.message}</p>
                          <p className="text-xs text-muted-foreground">
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Server className="h-4 w-4 text-violet-500" />
                {"System Health"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {HEALTH_ITEMS.map((item) => {
                const health = statusConfig[item.status]
                const Icon = item.icon
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`rounded-lg p-1.5 ${health.bg}`}>
                        <Icon className={`h-4 w-4 ${health.color}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {`${item.latency} latency`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {item.uptime}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-2 w-2 rounded-full ${health.dot}`}
                        />
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${health.color}`}
                        >
                          {health.label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )
              })}

              <Separator className="my-3" />

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{"CPU Usage"}</span>
                  <span className="font-mono font-medium">34%</span>
                </div>
                <Progress value={34} className="h-1.5" />

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{"Memory"}</span>
                  <span className="font-mono font-medium">62%</span>
                </div>
                <Progress value={62} className="h-1.5" />

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{"Disk"}</span>
                  <span className="font-mono font-medium">41%</span>
                </div>
                <Progress value={41} className="h-1.5" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
