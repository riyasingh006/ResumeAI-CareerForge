import type { LucideIcon } from "lucide-react"
import {
  LayoutDashboard,
  Upload,
  FileText,
  FilePen,
  MessageSquare,
  Target,
  Briefcase,
  BarChart3,
  BookOpen,
  UserRound,
  Settings,
  HelpCircle,
  LogOut,
} from "lucide-react"
import { ROUTES } from "./constants"

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  color: string
  hoverBg: string
  activeBg: string
  textColor: string
}

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    href: ROUTES.DASHBOARD,
    label: "nav.Dashboard",
    icon: LayoutDashboard,
    color: "text-violet-500",
    hoverBg: "hover:bg-violet-500/5 dark:hover:bg-violet-500/10",
    activeBg: "bg-violet-500/10 dark:bg-violet-500/20",
    textColor: "text-violet-500",
  },
  {
    href: ROUTES.UPLOAD,
    label: "nav.Upload Resume",
    icon: Upload,
    color: "text-blue-500",
    hoverBg: "hover:bg-blue-500/5 dark:hover:bg-blue-500/10",
    activeBg: "bg-blue-500/10 dark:bg-blue-500/20",
    textColor: "text-blue-500",
  },
  {
    href: ROUTES.BUILDER,
    label: "nav.Resume Builder",
    icon: FileText,
    color: "text-cyan-500",
    hoverBg: "hover:bg-cyan-500/5 dark:hover:bg-cyan-500/10",
    activeBg: "bg-cyan-500/10 dark:bg-cyan-500/20",
    textColor: "text-cyan-500",
  },
  {
    href: ROUTES.COVER_LETTER,
    label: "nav.Cover Letter",
    icon: FilePen,
    color: "text-orange-500",
    hoverBg: "hover:bg-orange-500/5 dark:hover:bg-orange-500/10",
    activeBg: "bg-orange-500/10 dark:bg-orange-500/20",
    textColor: "text-orange-500",
  },
  {
    href: ROUTES.INTERVIEW,
    label: "nav.Interview Prep",
    icon: MessageSquare,
    color: "text-emerald-500",
    hoverBg: "hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10",
    activeBg: "bg-emerald-500/10 dark:bg-emerald-500/20",
    textColor: "text-emerald-500",
  },
  {
    href: ROUTES.SKILL_GAP,
    label: "nav.Skill Gap",
    icon: Target,
    color: "text-pink-500",
    hoverBg: "hover:bg-pink-500/5 dark:hover:bg-pink-500/10",
    activeBg: "bg-pink-500/10 dark:bg-pink-500/20",
    textColor: "text-pink-500",
  },
  {
    href: ROUTES.APPLICATIONS,
    label: "nav.Applications",
    icon: Briefcase,
    color: "text-rose-500",
    hoverBg: "hover:bg-rose-500/5 dark:hover:bg-rose-500/10",
    activeBg: "bg-rose-500/10 dark:bg-rose-500/20",
    textColor: "text-rose-500",
  },
  {
    href: ROUTES.ANALYTICS,
    label: "nav.Analytics",
    icon: BarChart3,
    color: "text-indigo-500",
    hoverBg: "hover:bg-indigo-500/5 dark:hover:bg-indigo-500/10",
    activeBg: "bg-indigo-500/10 dark:bg-indigo-500/20",
    textColor: "text-indigo-500",
  },
  {
    href: ROUTES.RESOURCES,
    label: "nav.Resources",
    icon: BookOpen,
    color: "text-teal-500",
    hoverBg: "hover:bg-teal-500/5 dark:hover:bg-teal-500/10",
    activeBg: "bg-teal-500/10 dark:bg-teal-500/20",
    textColor: "text-teal-500",
  },
  {
    href: "/profile",
    label: "nav.Profile",
    icon: UserRound,
    color: "text-sky-500",
    hoverBg: "hover:bg-sky-500/5 dark:hover:bg-sky-500/10",
    activeBg: "bg-sky-500/10 dark:bg-sky-500/20",
    textColor: "text-sky-500",
  },
  {
    href: ROUTES.SETTINGS,
    label: "nav.Settings",
    icon: Settings,
    color: "text-slate-500",
    hoverBg: "hover:bg-slate-500/5 dark:hover:bg-slate-500/10",
    activeBg: "bg-slate-500/10 dark:bg-slate-500/20",
    textColor: "text-slate-500",
  },
  {
    href: ROUTES.HELP,
    label: "nav.Help",
    icon: HelpCircle,
    color: "text-yellow-500",
    hoverBg: "hover:bg-yellow-500/5 dark:hover:bg-yellow-500/10",
    activeBg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    textColor: "text-yellow-500",
  },
]

export const LOGOUT_ITEM = {
  label: "nav.Log Out",
  icon: LogOut,
  color: "text-red-500",
}
