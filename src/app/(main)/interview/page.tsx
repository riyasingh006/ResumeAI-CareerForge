"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import {
  MessageSquare,
  Code,
  User,
  Brain,
  FileText,
  Mic,
  Sparkles,
  Loader2,
  BookmarkCheck,
  AlertTriangle,
  Target,
  BarChart3,
} from "lucide-react"
import { useAppStore } from "@/store"
import { cn, generateId } from "@/lib/utils"
import type { InterviewQuestion } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { QuestionCard } from "@/components/interview/question-card"
import { MockInterview } from "@/components/interview/mock-interview"
import { InterviewScore } from "@/components/interview/interview-score"

type Category = "technical" | "hr" | "behavioral" | "coding" | "resume-based" | "mock-interview"

const categories: { value: Category; label: string; icon: React.ReactNode }[] = [
  { value: "technical", label: "Technical", icon: <Code className="h-4 w-4" /> },
  { value: "hr", label: "HR", icon: <User className="h-4 w-4" /> },
  { value: "behavioral", label: "Behavioral", icon: <Brain className="h-4 w-4" /> },
  { value: "coding", label: "Coding", icon: <Code className="h-4 w-4" /> },
  { value: "resume-based", label: "Resume-based", icon: <FileText className="h-4 w-4" /> },
  { value: "mock-interview", label: "Mock Interview", icon: <Mic className="h-4 w-4" /> },
]

const mockQuestions: InterviewQuestion[] = [
  {
    id: "q1",
    category: "technical",
    question: "Explain the difference between REST and GraphQL. When would you choose one over the other?",
    answer: "REST is an architectural style using HTTP methods (GET, POST, PUT, DELETE) with fixed endpoints returning standardized responses. GraphQL is a query language allowing clients to request exactly the data they need via a single endpoint. Choose REST for simple CRUD APIs with well-defined resources, and GraphQL when you need flexible data fetching, have complex nested data, or want to reduce over-fetching/under-fetching.",
    difficulty: "medium",
    tips: [
      "Mention real-world use cases for each approach",
      "Discuss performance implications like N+1 problems in GraphQL",
      "Talk about caching strategies differences",
    ],
  },
  {
    id: "q2",
    category: "behavioral",
    question: "Tell me about a time you had to deal with a conflict in your team. How did you handle it?",
    answer: "Use the STAR method: Situation, Task, Action, Result. Describe a specific conflict, explain your role, detail the steps you took to resolve it, and share the positive outcome. Focus on communication, empathy, and finding common ground.",
    difficulty: "medium",
    tips: [
      "Be specific about your actions, not just the team's",
      "Show emotional intelligence and active listening",
      "Highlight what you learned from the experience",
    ],
  },
  {
    id: "q3",
    category: "coding",
    question: "Given an array of integers, find two numbers that add up to a specific target. How would you solve this efficiently?",
    answer: "Use a hash map to store seen numbers and their indices. For each number, check if (target - current) exists in the map. This gives O(n) time and O(n) space complexity. The brute force approach would be O(n²) with nested loops.",
    difficulty: "easy",
    tips: [
      "Mention both brute force and optimized solutions",
      "Discuss time and space complexity tradeoffs",
      "Consider edge cases: negative numbers, duplicates, no solution",
    ],
  },
  {
    id: "q4",
    category: "hr",
    question: "Where do you see yourself in 5 years? How does this role fit into your career plan?",
    answer: "Focus on growth within the company, learning new technologies, taking on leadership responsibilities, and contributing to impactful projects. Show alignment between your goals and the company's trajectory.",
    difficulty: "easy",
    tips: [
      "Be realistic and genuine",
      "Show ambition but also loyalty to the company",
      "Mention specific skills you want to develop",
    ],
  },
  {
    id: "q5",
    category: "technical",
    question: "What is the CAP theorem and why is it important in distributed systems?",
    answer: "CAP theorem states that a distributed system can provide at most two of three guarantees: Consistency (all nodes see the same data), Availability (every request gets a response), and Partition Tolerance (system works despite network failures). Since network partitions are inevitable, you must choose between consistency and availability during a partition.",
    difficulty: "hard",
    tips: [
      "Give real-world examples: CP (MongoDB), AP (Cassandra), CA (traditional RDBMS)",
      "Discuss how modern systems handle tradeoffs",
      "Mention PACELC as an extension of CAP",
    ],
  },
  {
    id: "q6",
    category: "behavioral",
    question: "Describe a situation where you had to learn a new technology quickly to meet a project deadline.",
    answer: "Explain the urgency, how you prioritized learning, resources you used (docs, tutorials, mentorship), and how you applied the knowledge effectively. Emphasize your adaptability and learning strategies.",
    difficulty: "medium",
    tips: [
      "Highlight your learning methodology",
      "Show how you balanced learning with delivery",
      "Mention the outcome and what you retained long-term",
    ],
  },
  {
    id: "q7",
    category: "coding",
    question: "Implement a LRU Cache with O(1) time complexity for both get and put operations.",
    answer: "Use a combination of a doubly linked list and a hash map. The hash map provides O(1) lookup, and the doubly linked list allows O(1) insertion and deletion. On get, move the accessed node to the front. On put, add to front and evict from the back if at capacity.",
    difficulty: "hard",
    tips: [
      "Start with explaining the data structure choices",
      "Discuss why each operation is O(1)",
      "Consider thread safety in production implementations",
    ],
  },
  {
    id: "q8",
    category: "resume-based",
    question: "I see you mentioned project X on your resume. Can you walk me through the technical challenges you faced?",
    answer: "Focus on a specific technical challenge: what the problem was, why it was difficult, your approach to solving it, the technologies you used, and the outcome. Quantify results where possible.",
    difficulty: "medium",
    tips: [
      "Be prepared for deep follow-up questions",
      "Honest about what you personally contributed vs the team",
      "Connect the challenge to skills relevant to this role",
    ],
  },
  {
    id: "q9",
    category: "technical",
    question: "How would you design a real-time chat application? Walk me through the architecture.",
    answer: "Discuss WebSocket connections for real-time messaging, message queues (Redis/Kafka) for reliability, database choices (MongoDB for messages, Redis for sessions), load balancing, horizontal scaling, and features like typing indicators, read receipts, and message persistence.",
    difficulty: "hard",
    tips: [
      "Start with high-level architecture and drill down",
      "Discuss scalability and fault tolerance",
      "Mention security considerations: encryption, authentication",
    ],
  },
  {
    id: "q10",
    category: "hr",
    question: "Why should we hire you over other candidates?",
    answer: "Focus on your unique combination of skills, experience, and cultural fit. Highlight specific achievements that demonstrate your value. Show enthusiasm for the role and company. Connect your strengths directly to the job requirements.",
    difficulty: "easy",
    tips: [
      "Research the company and role thoroughly",
      "Quantify your achievements where possible",
      "Show genuine enthusiasm, not just confidence",
    ],
  },
  {
    id: "q11",
    category: "behavioral",
    question: "Tell me about a time you failed. What did you learn from it?",
    answer: "Choose a genuine failure that led to growth. Be honest about your mistakes, take responsibility, and focus heavily on what you learned and how you changed your approach afterward. Show self-awareness and growth mindset.",
    difficulty: "medium",
    tips: [
      "Don't choose a disguised success story",
      "Focus 70% on learning and growth, 30% on the failure",
      "Show how the lesson has been applied since",
    ],
  },
  {
    id: "q12",
    category: "coding",
    question: "Explain the difference between process and thread. When would you use each?",
    answer: "Processes are independent execution units with their own memory space, while threads share the same memory space within a process. Use processes for isolation (e.g., running different applications) and threads for concurrency within an application (e.g., handling multiple requests).",
    difficulty: "easy",
    tips: [
      "Discuss context switching costs",
      "Mention shared vs private resources",
      "Give practical examples from your experience",
    ],
  },
  {
    id: "q13",
    category: "technical",
    question: "What are microservices and when would you choose them over a monolith?",
    answer: "Microservices decompose an application into small, independently deployable services. Choose them for large teams, complex domains, different scaling needs per component, or technology diversity. Monoliths are better for small teams, simple domains, and when development speed is prioritized.",
    difficulty: "medium",
    tips: [
      "Discuss tradeoffs: complexity vs flexibility",
      "Mention challenges: distributed transactions, service discovery",
      "Reference real-world migration stories",
    ],
  },
  {
    id: "q14",
    category: "resume-based",
    question: "Your resume mentions experience with cloud technologies. Can you describe your most complex cloud deployment?",
    answer: "Describe the architecture, why cloud was chosen, services used (compute, storage, networking), security measures, cost optimization strategies, and the outcome. Mention any challenges and how you overcame them.",
    difficulty: "medium",
    tips: [
      "Be specific about cloud provider and services",
      "Mention CI/CD pipelines and infrastructure as code",
      "Discuss monitoring, logging, and incident response",
    ],
  },
  {
    id: "q15",
    category: "hr",
    question: "What is your preferred work style and how do you handle tight deadlines?",
    answer: "Describe your organizational methods, communication preferences, prioritization strategies, and how you maintain quality under pressure. Show that you are proactive, communicative, and reliable.",
    difficulty: "easy",
    tips: [
      "Be honest about your working style",
      "Give specific examples of meeting deadlines",
      "Show flexibility and willingness to adapt",
    ],
  },
]

export default function InterviewPage() {
  const { currentResume, atsScore } = useAppStore()
  const [selectedCategory, setSelectedCategory] = useState<Category>("technical")
  const [questionCount, setQuestionCount] = useState<string>("5")
  const [difficulty, setDifficulty] = useState<string>("mixed")
  const [isGenerating, setIsGenerating] = useState(false)
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set())
  const [showScore, setShowScore] = useState(false)
  const [mockInterviewMode, setMockInterviewMode] = useState(false)

  const generateQuestions = useCallback(() => {
    setIsGenerating(true)
    setTimeout(() => {
      let filtered = [...mockQuestions]
      if (selectedCategory !== "mock-interview") {
        filtered = filtered.filter((q) => q.category === selectedCategory)
      }
      if (difficulty !== "mixed") {
        filtered = filtered.filter((q) => q.difficulty === difficulty)
      }
      if (filtered.length === 0) {
        filtered = mockQuestions.filter(
          (q) => selectedCategory === "mock-interview" || q.category === selectedCategory
        )
      }
      const count = parseInt(questionCount)
      filtered = filtered.slice(0, count)
      setQuestions(filtered)
      setIsGenerating(false)
      setShowScore(false)
      setMockInterviewMode(selectedCategory === "mock-interview")
    }, 1500)
  }, [selectedCategory, questionCount, difficulty])

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleMockComplete = (answers: { questionId: string; answer: string; timeSpent: number }[]) => {
    setShowScore(true)
    setMockInterviewMode(false)
  }

  const categoryScores = [
    { category: "Technical Knowledge", score: 78, feedback: "Strong understanding of core concepts" },
    { category: "Problem Solving", score: 82, feedback: "Good approach to breaking down problems" },
    { category: "Communication", score: 75, feedback: "Clear explanations, could be more concise" },
    { category: "Behavioral", score: 70, feedback: "Good examples, structure answers more tightly" },
    { category: "Code Quality", score: 85, feedback: "Clean code with good practices" },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="space-y-8"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">Interview Prep</h1>
          </div>
          <p className="text-muted-foreground">
            Practice interview questions tailored to your resume and target role.
          </p>
        </div>

        {!showScore && !mockInterviewMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Configure Your Practice Session
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-medium">Category</label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {categories.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => setSelectedCategory(cat.value)}
                        className={cn(
                          "flex items-center gap-2 rounded-lg border p-3 text-sm font-medium transition-all",
                          selectedCategory === cat.value
                            ? "border-primary bg-primary/10 text-primary shadow-sm"
                            : "border-border hover:border-primary/30 hover:bg-muted/50"
                        )}
                      >
                        {cat.icon}
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Number of Questions</label>
                    <Select value={questionCount} onValueChange={setQuestionCount}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 Questions</SelectItem>
                        <SelectItem value="10">10 Questions</SelectItem>
                        <SelectItem value="15">15 Questions</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Difficulty Level</label>
                    <Select value={difficulty} onValueChange={setDifficulty}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mixed">Mixed</SelectItem>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={generateQuestions}
                  disabled={isGenerating}
                  className="w-full gap-2"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Questions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Questions
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {mockInterviewMode && !showScore && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-4">
              <Button
                variant="ghost"
                onClick={() => {
                  setMockInterviewMode(false)
                  setQuestions([])
                }}
                className="gap-1.5 text-muted-foreground"
              >
                Back to Configuration
              </Button>
            </div>
            <MockInterview questions={questions} onComplete={handleMockComplete} />
          </motion.div>
        )}

        {showScore && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Button
              variant="ghost"
              onClick={() => {
                setShowScore(false)
                setMockInterviewMode(false)
              }}
              className="gap-1.5 text-muted-foreground"
            >
              Back to Questions
            </Button>
            <InterviewScore
              overallScore={77}
              categoryBreakdown={categoryScores}
              averageScore={70}
              improvementTips={[
                "Practice structuring behavioral answers with the STAR method more consistently.",
                "Work on providing more specific metrics and quantifiable results in your responses.",
                "Consider practicing time management - some answers could be more concise.",
                "Review system design fundamentals for architecture-related questions.",
              ]}
            />
          </motion.div>
        )}

        {questions.length > 0 && !mockInterviewMode && !showScore && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Generated Questions ({questions.length})
              </h2>
              <div className="flex items-center gap-2">
                {bookmarks.size > 0 && (
                  <Badge variant="info" className="gap-1">
                    <BookmarkCheck className="h-3 w-3" />
                    {bookmarks.size} Saved
                  </Badge>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {questions.map((question, index) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  index={index}
                  onBookmark={toggleBookmark}
                  bookmarked={bookmarks.has(question.id)}
                />
              ))}
            </div>

            {questions.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="border-0 shadow-md bg-gradient-to-br from-primary/5 to-muted/20">
                  <CardContent className="flex items-center justify-between p-5">
                    <div className="flex items-center gap-3">
                      <BarChart3 className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm font-medium">Ready to see your performance?</p>
                        <p className="text-xs text-muted-foreground">
                          Review questions first, then check your score.
                        </p>
                      </div>
                    </div>
                    <Button onClick={() => setShowScore(true)} className="gap-2">
                      <Target className="h-4 w-4" />
                      View Score
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>
        )}

        {!currentResume && questions.length === 0 && !isGenerating && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="border-0 shadow-md border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 space-y-3">
                <AlertTriangle className="h-10 w-10 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground text-center max-w-md">
                  Upload a resume first for personalized resume-based questions. You can still practice with general categories.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
