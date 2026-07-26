"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import {
  Target,
  Sparkles,
  Loader2,
  AlertTriangle,
  Route,
  BookOpen,
  ArrowRight,
  MapPin,
} from "lucide-react"
import { useAppStore } from "@/store"
import { cn, generateId } from "@/lib/utils"
import type { SkillGap, SkillEntry } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SkillInput } from "@/components/skill-gap/skill-input"
import { RoadmapView } from "@/components/skill-gap/roadmap-view"
import { ResourceCards } from "@/components/skill-gap/resource-cards"
import { LearningPath } from "@/components/skill-gap/learning-path"

const TARGET_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "DevOps Engineer",
  "Data Scientist",
  "Machine Learning Engineer",
  "Cloud Architect",
  "Mobile Developer",
  "Data Engineer",
  "Site Reliability Engineer",
  "Product Manager",
  "UX Designer",
  "Security Engineer",
  "AI/ML Engineer",
]

const mockSkillGapData: SkillGap = {
  missingSkills: ["Kubernetes", "System Design", "Redis", "Kafka", "GraphQL", "CI/CD"],
  roadmap: [
    {
      skill: "System Design",
      level: "advanced",
      duration: "4-6 weeks",
      steps: [
        "Learn distributed system fundamentals",
        "Study common system design patterns",
        "Practice designing real-world systems (URL shortener, chat app)",
        "Understand CAP theorem and consistency models",
        "Study scalability patterns (horizontal vs vertical scaling)",
        "Practice mock system design interviews",
      ],
    },
    {
      skill: "Kubernetes",
      level: "intermediate",
      duration: "3-4 weeks",
      steps: [
        "Learn Docker fundamentals",
        "Understand K8s architecture (pods, services, deployments)",
        "Set up a local K8s cluster with Minikube",
        "Practice deploying multi-container applications",
        "Learn about Helm charts and K8s networking",
        "Study monitoring and logging in K8s",
      ],
    },
    {
      skill: "Redis",
      level: "intermediate",
      duration: "2-3 weeks",
      steps: [
        "Learn Redis data structures (strings, hashes, lists, sets)",
        "Understand caching strategies (TTL, eviction policies)",
        "Practice pub/sub messaging patterns",
        "Learn Redis persistence (RDB, AOF)",
        "Study Redis clustering and Sentinel",
        "Implement a real-world caching solution",
      ],
    },
    {
      skill: "Kafka",
      level: "advanced",
      duration: "3-4 weeks",
      steps: [
        "Understand event-driven architecture concepts",
        "Learn Kafka producers, consumers, and topics",
        "Set up a local Kafka cluster",
        "Practice building streaming applications",
        "Study exactly-once semantics and exactly-once delivery",
        "Learn Kafka Connect and Schema Registry",
      ],
    },
    {
      skill: "GraphQL",
      level: "intermediate",
      duration: "2-3 weeks",
      steps: [
        "Learn GraphQL schema design and types",
        "Build a GraphQL API with Apollo Server or Hasura",
        "Practice queries, mutations, and subscriptions",
        "Understand DataLoader and N+1 problem solutions",
        "Learn about federation for microservices",
        "Integrate GraphQL with React/frontend applications",
      ],
    },
    {
      skill: "CI/CD",
      level: "intermediate",
      duration: "2 weeks",
      steps: [
        "Understand CI/CD pipeline concepts",
        "Set up GitHub Actions or GitLab CI/CD",
        "Learn about testing stages (unit, integration, e2e)",
        "Practice automated deployment strategies (blue-green, canary)",
        "Study infrastructure as code with Terraform",
        "Implement monitoring and rollback procedures",
      ],
    },
  ],
  courses: [
    { title: "System Design Interview Course", platform: "Educative", url: "https://educative.io", rating: 4.8, duration: "20 hours" },
    { title: "Kubernetes for Developers", platform: "Coursera", url: "https://coursera.org", rating: 4.6, duration: "30 hours" },
    { title: "Redis University", platform: "Redis", url: "https://university.redis.com", rating: 4.7, duration: "15 hours" },
    { title: "Apache Kafka Fundamentals", platform: "Confluent", url: "https://confluent.io", rating: 4.5, duration: "25 hours" },
    { title: "GraphQL Complete Guide", platform: "Udemy", url: "https://udemy.com", rating: 4.4, duration: "18 hours" },
  ],
  certifications: [
    { name: "Certified Kubernetes Administrator (CKA)", issuer: "CNCF", url: "https://training.linuxfoundation.org", difficulty: "advanced" },
    { name: "AWS Solutions Architect", issuer: "Amazon", url: "https://aws.amazon.com/certification", difficulty: "intermediate" },
    { name: "Redis Certified Developer", issuer: "Redis", url: "https://university.redis.com", difficulty: "intermediate" },
  ],
  projects: [
    {
      title: "Real-time Chat Application",
      description: "Build a scalable chat app using WebSockets, Redis pub/sub, and message queuing with Kafka.",
      technologies: ["Node.js", "Redis", "Kafka", "WebSocket", "React"],
      difficulty: "advanced",
    },
    {
      title: "URL Shortener with Analytics",
      description: "Design a URL shortener service with caching layer (Redis), analytics pipeline, and rate limiting.",
      technologies: ["Go", "Redis", "PostgreSQL", "Docker", "Kubernetes"],
      difficulty: "intermediate",
    },
    {
      title: "Event-Driven Microservices",
      description: "Create a microservices architecture with Kafka event streaming and GraphQL API gateway.",
      technologies: ["TypeScript", "Kafka", "GraphQL", "Docker", "K8s"],
      difficulty: "advanced",
    },
  ],
  youtubeResources: [
    { title: "System Design Full Course", channel: "Gaurav Sen", url: "https://youtube.com", duration: "4 hours" },
    { title: "Kubernetes Tutorial for Beginners", channel: "TechWorld with Nana", url: "https://youtube.com", duration: "3 hours" },
    { title: "Redis Crash Course", channel: "Fireship", url: "https://youtube.com", duration: "30 minutes" },
    { title: "Apache Kafka in 5 Minutes", channel: "ByteByteGo", url: "https://youtube.com", duration: "15 minutes" },
  ],
  githubRepos: [
    { name: "kubernetes/kubernetes", url: "https://github.com/kubernetes/kubernetes", stars: 110000, description: "Production-Grade Container Scheduling and Management" },
    { name: "redis/redis", url: "https://github.com/redis/redis", stars: 67000, description: "In-memory data store used as database, cache, and message broker" },
    { name: "confluentinc/confluent-kafka-go", url: "https://github.com/confluentinc/confluent-kafka-go", stars: 4500, description: "Confluent's Apache Kafka Go client" },
  ],
  leetcodeProblems: [
    { title: "Design In-Memory File System", difficulty: "hard", url: "https://leetcode.com", topic: "System Design" },
    { title: "LRU Cache", difficulty: "medium", url: "https://leetcode.com", topic: "Data Structures" },
    { title: "Implement Trie", difficulty: "medium", url: "https://leetcode.com", topic: "Data Structures" },
    { title: "Design Twitter", difficulty: "medium", url: "https://leetcode.com", topic: "System Design" },
    { title: "Snapshot Array", difficulty: "medium", url: "https://leetcode.com", topic: "Data Structures" },
  ],
}

export default function SkillGapPage() {
  const { currentResume } = useAppStore()
  const [skills, setSkills] = useState<SkillEntry[]>([])
  const [targetRole, setTargetRole] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [skillGapData, setSkillGapData] = useState<SkillGap | null>(null)

  const handleAnalyze = useCallback(() => {
    if (skills.length === 0 || !targetRole) return
    setIsAnalyzing(true)
    setTimeout(() => {
      setSkillGapData(mockSkillGapData)
      setIsAnalyzing(false)
    }, 2000)
  }, [skills, targetRole])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="space-y-8"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Skill Gap Analyzer</h1>
          </div>
          <p className="text-muted-foreground">
            Identify missing skills and get a personalized learning roadmap for your target role.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Configure Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-medium">Your Current Skills</label>
                <SkillInput skills={skills} onChange={setSkills} />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium">Target Role</label>
                <Select value={targetRole} onValueChange={setTargetRole}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your target role..." />
                  </SelectTrigger>
                  <SelectContent>
                    {TARGET_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing || skills.length === 0 || !targetRole}
                className="w-full gap-2"
                size="lg"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing Skill Gap...
                  </>
                ) : (
                  <>
                    <Target className="h-4 w-4" />
                    Analyze Skill Gap
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {skillGapData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-0 shadow-lg bg-gradient-to-br from-red-500/5 to-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="h-5 w-5 text-red-500" />
                    <h2 className="text-lg font-semibold">Missing Skills</h2>
                    <Badge variant="destructive" className="ml-auto text-xs">
                      {skillGapData.missingSkills.length} gaps found
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {skillGapData.missingSkills.map((skill) => (
                      <motion.div
                        key={skill}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                      >
                        <Badge
                          variant="outline"
                          className="bg-red-500/5 border-red-500/20 text-red-700 dark:text-red-400 px-3 py-1.5 text-sm"
                        >
                          {skill}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Route className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">Learning Path</h2>
                  </div>
                  <LearningPath items={skillGapData.roadmap} />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Route className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">Detailed Roadmap</h2>
                  </div>
                  <RoadmapView items={skillGapData.roadmap} />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">Resources & Recommendations</h2>
                  </div>
                  <ResourceCards
                    courses={skillGapData.courses}
                    certifications={skillGapData.certifications}
                    projects={skillGapData.projects}
                    youtubeResources={skillGapData.youtubeResources}
                    githubRepos={skillGapData.githubRepos}
                    leetcodeProblems={skillGapData.leetcodeProblems}
                  />
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}

        {!skillGapData && !isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="border-0 shadow-md border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/5">
                  <Target className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-semibold text-muted-foreground">
                    Ready to Find Your Skill Gaps?
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-md">
                    Add your current skills and select a target role to get a comprehensive
                    analysis of what you need to learn, complete with courses, projects, and a
                    personalized roadmap.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
