"use client"

import {
  ExternalLink,
  Star,
  Clock,
  Code,
  Play,
  BookOpen,
  Award,
  FolderKanban,
  CirclePlay,
  FolderGit2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type {
  Course,
  CertificationSuggestion,
  ProjectSuggestion,
  YouTubeResource,
  GitHubRepo,
  LeetCodeProblem,
} from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ResourceCardsProps {
  courses: Course[]
  certifications: CertificationSuggestion[]
  projects: ProjectSuggestion[]
  youtubeResources: YouTubeResource[]
  githubRepos: GitHubRepo[]
  leetcodeProblems: LeetCodeProblem[]
}

const difficultyBadgeColor: Record<string, string> = {
  beginner: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  intermediate: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  advanced: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  easy: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  medium: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  hard: "bg-red-500/15 text-red-700 dark:text-red-400",
}

function CourseCard({ course }: { course: Course }) {
  return (
    <Card className="border-0 shadow-sm transition-all hover:shadow-md">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 flex-1">
            <h4 className="text-sm font-semibold leading-tight">{course.title}</h4>
            <p className="text-xs text-muted-foreground">{course.platform}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-amber-500">
            <Star className="h-3.5 w-3.5 fill-amber-500" />
            {course.rating}
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {course.duration}
          </span>
        </div>
        <Button variant="outline" size="sm" className="w-full gap-1.5" asChild>
          <a href={course.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5" />
            {"View Course"}
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}

function CertificationCard({ cert }: { cert: CertificationSuggestion }) {
  const color = difficultyBadgeColor[cert.difficulty?.toLowerCase()] || ""
  return (
    <Card className="border-0 shadow-sm transition-all hover:shadow-md">
      <CardContent className="p-4 space-y-3">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold leading-tight">{cert.name}</h4>
          <p className="text-xs text-muted-foreground">{cert.issuer}</p>
        </div>
        <Badge variant="outline" className={cn("text-[10px] capitalize w-fit", color)}>
          {cert.difficulty}
        </Badge>
        <Button variant="outline" size="sm" className="w-full gap-1.5" asChild>
          <a href={cert.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5" />
            {"Learn More"}
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}

function ProjectCard({ project }: { project: ProjectSuggestion }) {
  const color = difficultyBadgeColor[project.difficulty?.toLowerCase()] || ""
  return (
    <Card className="border-0 shadow-sm transition-all hover:shadow-md">
      <CardContent className="p-4 space-y-3">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold leading-tight">{project.title}</h4>
          <p className="text-xs text-muted-foreground line-clamp-2">{project.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={cn("text-[10px] capitalize", color)}>
            {project.difficulty}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-1">
          {project.technologies.map((tech) => (
            <Badge key={tech} variant="secondary" className="text-[10px]">
              {tech}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function YouTubeCard({ resource }: { resource: YouTubeResource }) {
  return (
    <Card className="border-0 shadow-sm transition-all hover:shadow-md">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-red-500/10">
            <CirclePlay className="h-5 w-5 text-red-500" />
          </div>
          <div className="space-y-1 flex-1">
            <h4 className="text-sm font-semibold leading-tight">{resource.title}</h4>
            <p className="text-xs text-muted-foreground">{resource.channel}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {resource.duration}
          </span>
        </div>
        <Button variant="outline" size="sm" className="w-full gap-1.5" asChild>
          <a href={resource.url} target="_blank" rel="noopener noreferrer">
            <Play className="h-3.5 w-3.5" />
            {"Watch"}
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}

function GitHubCard({ repo }: { repo: GitHubRepo }) {
  return (
    <Card className="border-0 shadow-sm transition-all hover:shadow-md">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-foreground/5">
            <FolderGit2 className="h-5 w-5" />
          </div>
          <div className="space-y-1 flex-1">
            <h4 className="text-sm font-semibold leading-tight">{repo.name}</h4>
            <p className="text-xs text-muted-foreground line-clamp-2">{repo.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-amber-500">
          <Star className="h-3.5 w-3.5 fill-amber-500" />
          {`${repo.stars.toLocaleString()} stars`}
        </div>
        <Button variant="outline" size="sm" className="w-full gap-1.5" asChild>
          <a href={repo.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5" />
            {"View Repo"}
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}

function LeetCodeCard({ problem }: { problem: LeetCodeProblem }) {
  const color = difficultyBadgeColor[problem.difficulty?.toLowerCase()] || ""
  return (
    <Card className="border-0 shadow-sm transition-all hover:shadow-md">
      <CardContent className="p-4 space-y-3">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold leading-tight">{problem.title}</h4>
          <p className="text-xs text-muted-foreground">{problem.topic}</p>
        </div>
        <Badge variant="outline" className={cn("text-[10px] capitalize w-fit", color)}>
          {problem.difficulty}
        </Badge>
        <Button variant="outline" size="sm" className="w-full gap-1.5" asChild>
          <a href={problem.url} target="_blank" rel="noopener noreferrer">
            <Code className="h-3.5 w-3.5" />
            {"Solve"}
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}

export function ResourceCards({
  courses,
  certifications,
  projects,
  youtubeResources,
  githubRepos,
  leetcodeProblems,
}: ResourceCardsProps) {
  const tabItems = [
    { value: "courses", label: "Courses", icon: BookOpen, count: courses.length },
    { value: "certifications", label: "Certifications", icon: Award, count: certifications.length },
    { value: "projects", label: "Projects", icon: FolderKanban, count: projects.length },
    { value: "youtube", label: "YouTube", icon: CirclePlay, count: youtubeResources.length },
    { value: "github", label: "GitHub", icon: FolderGit2, count: githubRepos.length },
    { value: "leetcode", label: "LeetCode", icon: Code, count: leetcodeProblems.length },
  ]

  return (
    <Tabs defaultValue="courses" className="w-full">
      <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-transparent p-0">
        {tabItems.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg"
          >
            <tab.icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{tab.label}</span>
            <Badge
              variant="secondary"
              className="ml-1 h-5 min-w-[20px] justify-center text-[10px] bg-white/10"
            >
              {tab.count}
            </Badge>
          </TabsTrigger>
        ))}
      </TabsList>

      <div className="mt-4">
        <TabsContent value="courses">
          {courses.length === 0 ? (
            <EmptyState message={"No course recommendations yet."} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c, i) => (
                <CourseCard key={i} course={c} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="certifications">
          {certifications.length === 0 ? (
            <EmptyState message={"No certification suggestions yet."} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {certifications.map((c, i) => (
                <CertificationCard key={i} cert={c} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="projects">
          {projects.length === 0 ? (
            <EmptyState message={"No project suggestions yet."} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p, i) => (
                <ProjectCard key={i} project={p} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="youtube">
          {youtubeResources.length === 0 ? (
            <EmptyState message={"No YouTube resources yet."} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {youtubeResources.map((r, i) => (
                <YouTubeCard key={i} resource={r} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="github">
          {githubRepos.length === 0 ? (
            <EmptyState message={"No GitHub repositories yet."} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {githubRepos.map((r, i) => (
                <GitHubCard key={i} repo={r} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="leetcode">
          {leetcodeProblems.length === 0 ? (
            <EmptyState message={"No LeetCode problems yet."} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {leetcodeProblems.map((p, i) => (
                <LeetCodeCard key={i} problem={p} />
              ))}
            </div>
          )}
        </TabsContent>
      </div>
    </Tabs>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12 text-center">
      <BookOpen className="mb-3 h-10 w-10 text-muted-foreground/30" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
