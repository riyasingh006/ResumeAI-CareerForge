export const APP_NAME = "ResumeAI";
export const APP_DESCRIPTION = "AI-Powered Resume Analyzer & ATS Score Platform";

export const SUPPORTED_FILE_TYPES = {
  extensions: [".pdf", ".docx", ".txt"],
  mimeTypes: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ],
} as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  DASHBOARD: "/dashboard",
  ALL_RESUMES: "/resumes",
  UPLOAD: "/upload",
  ANALYSIS: "/analysis",
  BUILDER: "/builder",
  COVER_LETTER: "/cover-letter",
  SKILL_GAP: "/skill-gap",
  APPLICATIONS: "/applications",
  INTERVIEW: "/interview",
  RECRUITER: "/recruiter",
  RECOMMENDATIONS: "/recommendations",
  BADGES: "/badges",
  SETTINGS: "/settings",
  ADMIN: "/admin",
  ANALYTICS: "/analytics",
  RESOURCES: "/resources",
  HELP: "/help",
} as const;

export const NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.DASHBOARD, icon: "LayoutDashboard" },
  { label: "Upload Resume", href: ROUTES.UPLOAD, icon: "Upload" },
  { label: "Analysis", href: ROUTES.ANALYSIS, icon: "BarChart3" },
  { label: "Resume Builder", href: ROUTES.BUILDER, icon: "FileText" },
  { label: "Cover Letter", href: ROUTES.COVER_LETTER, icon: "Mail" },
  { label: "Skill Gap", href: ROUTES.SKILL_GAP, icon: "Target" },
  { label: "Mock Interview", href: ROUTES.INTERVIEW, icon: "MessageSquare" },
  { label: "Recruiter", href: ROUTES.RECRUITER, icon: "Users" },
  { label: "Analytics", href: ROUTES.ANALYTICS, icon: "PieChart" },
  { label: "Resources", href: ROUTES.RESOURCES, icon: "BookOpen" },
  { label: "Settings", href: ROUTES.SETTINGS, icon: "Settings" },
] as const;

export const SIDEBAR_COLORS: Record<string, { active: string; hover: string; text: string; border: string }> = {
  [ROUTES.DASHBOARD]: {
    active: "bg-blue-500/10 dark:bg-blue-500/20",
    hover: "hover:bg-blue-500/5 dark:hover:bg-blue-500/10",
    text: "text-blue-500",
    border: "border-blue-500",
  },
  [ROUTES.UPLOAD]: {
    active: "bg-emerald-500/10 dark:bg-emerald-500/20",
    hover: "hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10",
    text: "text-emerald-500",
    border: "border-emerald-500",
  },
  [ROUTES.BUILDER]: {
    active: "bg-green-500/10 dark:bg-green-500/20",
    hover: "hover:bg-green-500/5 dark:hover:bg-green-500/10",
    text: "text-green-500",
    border: "border-green-500",
  },
  [ROUTES.COVER_LETTER]: {
    active: "bg-purple-500/10 dark:bg-purple-500/20",
    hover: "hover:bg-purple-500/5 dark:hover:bg-purple-500/10",
    text: "text-purple-500",
    border: "border-purple-500",
  },
  [ROUTES.INTERVIEW]: {
    active: "bg-red-500/10 dark:bg-red-500/20",
    hover: "hover:bg-red-500/5 dark:hover:bg-red-500/10",
    text: "text-red-500",
    border: "border-red-500",
  },
  [ROUTES.SKILL_GAP]: {
    active: "bg-cyan-500/10 dark:bg-cyan-500/20",
    hover: "hover:bg-cyan-500/5 dark:hover:bg-cyan-500/10",
    text: "text-cyan-500",
    border: "border-cyan-500",
  },
  [ROUTES.ANALYTICS]: {
    active: "bg-orange-500/10 dark:bg-orange-500/20",
    hover: "hover:bg-orange-500/5 dark:hover:bg-orange-500/10",
    text: "text-orange-500",
    border: "border-orange-500",
  },
  [ROUTES.RESOURCES]: {
    active: "bg-pink-500/10 dark:bg-pink-500/20",
    hover: "hover:bg-pink-500/5 dark:hover:bg-pink-500/10",
    text: "text-pink-500",
    border: "border-pink-500",
  },
  [ROUTES.SETTINGS]: {
    active: "bg-gray-500/10 dark:bg-gray-500/20",
    hover: "hover:bg-gray-500/5 dark:hover:bg-gray-500/10",
    text: "text-gray-500",
    border: "border-gray-500",
  },
  [ROUTES.HELP]: {
    active: "bg-indigo-500/10 dark:bg-indigo-500/20",
    hover: "hover:bg-indigo-500/5 dark:hover:bg-indigo-500/10",
    text: "text-indigo-500",
    border: "border-indigo-500",
  },
} as const;

export const SCORE_THRESHOLDS = {
  EXCELLENT: 90,
  GOOD: 75,
  FAIR: 60,
  NEEDS_IMPROVEMENT: 40,
  POOR: 0,
} as const;

export const DEFAULT_AVATAR_URL =
  "https://avatars.githubusercontent.com/u/00000000?v=4";

export const SOCIAL_LINKS = {
  GITHUB: "https://github.com",
  TWITTER: "https://twitter.com",
  LINKEDIN: "https://linkedin.com",
} as const;

export const INDUSTRY_OPTIONS = [
  "Technology",
  "Finance",
  "Healthcare",
  "Education",
  "Marketing",
  "Engineering",
  "Design",
  "Sales",
  "Legal",
  "Manufacturing",
  "Retail",
  "Media",
  "Consulting",
  "Real Estate",
  "Other",
] as const;

export const TARGET_ROLE_OPTIONS = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "Machine Learning Engineer",
  "DevOps Engineer",
  "Product Manager",
  "UX Designer",
  "UI Designer",
  "Project Manager",
  "Business Analyst",
  "Marketing Manager",
  "Sales Representative",
  "Financial Analyst",
  "Operations Manager",
  "HR Manager",
  "Other",
] as const;
