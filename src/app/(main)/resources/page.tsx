"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Star,
  Clock,
  Play,
  ExternalLink,
  Filter,
  X,
  Code,
  Brain,
  Cloud,
  BarChart3,
} from "lucide-react"

interface Resource {
  id: string
  title: string
  instructor: string
  platform: string
  duration: string
  rating: number
  level: "Beginner" | "Intermediate" | "Advanced"
  category: string
  thumbnail: string
  url: string
  tags: string[]
}

const categories = [
  { label: "All", value: "all", icon: Filter },
  { label: "Programming", value: "programming", icon: Code },
  { label: "AI/ML", value: "ai-ml", icon: Brain },
  { label: "Web Dev", value: "web-dev", icon: Code },
  { label: "DevOps", value: "devops", icon: Cloud },
  { label: "DSA", value: "dsa", icon: BarChart3 },
]

const resources: Resource[] = [
  {
    id: "1",
    title: "Python for Everybody - Complete Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "14h 30m",
    rating: 4.8,
    level: "Beginner",
    category: "programming",
    thumbnail: "from-blue-500 to-cyan-400",
    url: "https://youtube.com/playlist?list=PLQVvvaa0QuDfCrnVbQnT03kJyKZSKn6wa",
    tags: ["Python", "Beginner Friendly"],
  },
  {
    id: "2",
    title: "JavaScript Mastery - Complete Course",
    instructor: "CodeWithHarry",
    platform: "YouTube",
    duration: "18h 45m",
    rating: 4.9,
    level: "Intermediate",
    category: "programming",
    thumbnail: "from-yellow-500 to-amber-400",
    url: "https://youtube.com/playlist?list=PLu71Ixkq6JhnvCiLb3tKvJiKz0lY0lM3P",
    tags: ["JavaScript", "ES6", "DOM"],
  },
  {
    id: "3",
    title: "React.js Full Course for Beginners",
    instructor: "Hitesh Choudhary",
    platform: "YouTube",
    duration: "11h 20m",
    rating: 4.8,
    level: "Intermediate",
    category: "web-dev",
    thumbnail: "from-cyan-500 to-blue-400",
    url: "https://youtube.com/playlist?list=PL4cUxeGkcC9gZD-Tvwfod6gaISzfRiP9d",
    tags: ["React", "Frontend", "Hooks"],
  },
  {
    id: "4",
    title: "Node.js and Express.js Full Course",
    instructor: "Hitesh Choudhary",
    platform: "YouTube",
    duration: "8h 40m",
    rating: 4.7,
    level: "Intermediate",
    category: "web-dev",
    thumbnail: "from-green-500 to-emerald-400",
    url: "https://youtube.com/playlist?list=PL4cUxeGkcC9hwlytfII94JEF8s7N5d0h_",
    tags: ["Node.js", "Express", "Backend"],
  },
  {
    id: "5",
    title: "Data Structures & Algorithms - Striver",
    instructor: "Striver",
    platform: "YouTube",
    duration: "30h 00m",
    rating: 4.9,
    level: "Intermediate",
    category: "dsa",
    thumbnail: "from-violet-500 to-purple-400",
    url: "https://youtube.com/playlist?list=PLgUwDviBIf0nHbNew-Ryd6wJoSxZCMYw_",
    tags: ["DSA", "LeetCode", "Coding Interview"],
  },
  {
    id: "6",
    title: "A2Z DSA Sheet - takeUforward",
    instructor: "takeUforward",
    platform: "YouTube",
    duration: "40h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "dsa",
    thumbnail: "from-indigo-500 to-violet-400",
    url: "https://youtube.com/playlist?list=PLgUwDviBIf0p4fhDRAY00Ap1KLaKHhq4_",
    tags: ["DSA", "Problem Solving"],
  },
  {
    id: "7",
    title: "Algorithms - Abdul Bari",
    instructor: "Striver",
    platform: "YouTube",
    duration: "25h 00m",
    rating: 4.9,
    level: "Advanced",
    category: "dsa",
    thumbnail: "from-pink-500 to-rose-400",
    url: "https://youtube.com/playlist?list=PLDN4rrl48XKpZkf03uYHarLF9vqOk16_-",
    tags: ["Algorithms", "Competitive Programming"],
  },
  {
    id: "8",
    title: "Machine Learning A-Z",
    instructor: "Krish Naik",
    platform: "YouTube",
    duration: "12h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "ai-ml",
    thumbnail: "from-purple-500 to-violet-400",
    url: "https://youtube.com/playlist?list=PLZoTAELRMXVMdJ5sqbCK2LiM0HhQVWNzm",
    tags: ["Machine Learning", "Python", "Scikit-learn"],
  },
  {
    id: "9",
    title: "Deep Learning with TensorFlow",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 45m",
    rating: 4.6,
    level: "Advanced",
    category: "ai-ml",
    thumbnail: "from-fuchsia-500 to-pink-400",
    url: "https://youtube.com/playlist?list=PLQVvvaa0QuDfCrnVbQnT0",
    tags: ["Deep Learning", "TensorFlow"],
  },
  {
    id: "10",
    title: "Natural Language Processing Specialization",
    instructor: "Krish Naik",
    platform: "Coursera",
    duration: "16h 00m",
    rating: 4.7,
    level: "Advanced",
    category: "ai-ml",
    thumbnail: "from-teal-500 to-cyan-400",
    url: "https://coursera.org/learn/nlp",
    tags: ["NLP", "Transformers", "AI"],
  },
  {
    id: "11",
    title: "Generative AI with LLMs",
    instructor: "Krish Naik",
    platform: "Coursera",
    duration: "8h 00m",
    rating: 4.8,
    level: "Advanced",
    category: "ai-ml",
    thumbnail: "from-amber-500 to-orange-400",
    url: "https://coursera.org/learn/generative-ai",
    tags: ["GenAI", "LLMs", "LangChain"],
  },
  {
    id: "12",
    title: "LangChain for LLM App Development",
    instructor: "Krish Naik",
    platform: "YouTube",
    duration: "4h 30m",
    rating: 4.6,
    level: "Advanced",
    category: "ai-ml",
    thumbnail: "from-red-500 to-rose-400",
    url: "https://youtube.com/playlist?list=PLZoTAELRMXVM",
    tags: ["LangChain", "LLMs", "RAG"],
  },
  {
    id: "13",
    title: "Docker Tutorial for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 20m",
    rating: 4.7,
    level: "Beginner",
    category: "devops",
    thumbnail: "from-blue-500 to-sky-400",
    url: "https://youtube.com/playlist?list=PL4cUxeGkcC9",
    tags: ["Docker", "Containers", "DevOps"],
  },
  {
    id: "14",
    title: "AWS Cloud Practitioner Essentials",
    instructor: "Kunal Kushwaha",
    platform: "edX",
    duration: "6h 00m",
    rating: 4.6,
    level: "Beginner",
    category: "devops",
    thumbnail: "from-orange-500 to-amber-400",
    url: "https://edx.org/learn/aws",
    tags: ["AWS", "Cloud", "Certification"],
  },
  {
    id: "15",
    title: "Kubernetes for Beginners",
    instructor: "Kunal Kushwaha",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.5,
    level: "Intermediate",
    category: "devops",
    thumbnail: "from-violet-500 to-indigo-400",
    url: "https://youtube.com/playlist?list=PL4cUxeGkcC9h",
    tags: ["Kubernetes", "Containers", "DevOps"],
  },
  {
    id: "16",
    title: "AWS Certified Solutions Architect",
    instructor: "Kunal Kushwaha",
    platform: "YouTube",
    duration: "8h 00m",
    rating: 4.8,
    level: "Advanced",
    category: "devops",
    thumbnail: "from-yellow-500 to-orange-400",
    url: "https://youtube.com/playlist?list=PL4cUxeGkcC9hS",
    tags: ["AWS", "Cloud Architecture"],
  },
  {
    id: "17",
    title: "TypeScript Full Course",
    instructor: "CodeWithHarry",
    platform: "YouTube",
    duration: "5h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "programming",
    thumbnail: "from-blue-600 to-blue-400",
    url: "https://youtube.com/playlist?list=PLu71Ixkq6Jh",
    tags: ["TypeScript", "JavaScript"],
  },
  {
    id: "18",
    title: "Advanced JavaScript Concepts",
    instructor: "CodeWithHarry",
    platform: "YouTube",
    duration: "12h 00m",
    rating: 4.8,
    level: "Advanced",
    category: "programming",
    thumbnail: "from-yellow-600 to-amber-500",
    url: "https://youtube.com/playlist?list=PLu71Ixkq6JhP",
    tags: ["JavaScript", "Advanced", "Closures"],
  },
  {
    id: "19",
    title: "Git & GitHub Crash Course",
    instructor: "Hitesh Choudhary",
    platform: "YouTube",
    duration: "2h 15m",
    rating: 4.8,
    level: "Beginner",
    category: "devops",
    thumbnail: "from-gray-500 to-slate-400",
    url: "https://youtube.com/playlist?list=PLu71Ixkq6Jhn",
    tags: ["Git", "GitHub", "Version Control"],
  },
  {
    id: "20",
    title: "Next.js 14 Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "7h 30m",
    rating: 4.8,
    level: "Intermediate",
    category: "web-dev",
    thumbnail: "from-slate-500 to-gray-400",
    url: "https://youtube.com/playlist?list=PL4cUxeGkcC9hVpJG4",
    tags: ["Next.js", "React", "SSR"],
  },
  {
    id: "21",
    title: "System Design for Interviews",
    instructor: "Kunal Kushwaha",
    platform: "YouTube",
    duration: "8h 00m",
    rating: 4.8,
    level: "Advanced",
    category: "dsa",
    thumbnail: "from-indigo-500 to-blue-400",
    url: "https://youtube.com/playlist?list=PL4cUxeGkcC9h",
    tags: ["System Design", "Architecture"],
  },
  {
    id: "22",
    title: "Python for Data Science & ML",
    instructor: "Krish Naik",
    platform: "YouTube",
    duration: "20h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "ai-ml",
    thumbnail: "from-emerald-500 to-lime-400",
    url: "https://youtube.com/playlist?list=PLZoTAELRMXVMd",
    tags: ["Python", "Data Science", "ML"],
  },
  {
    id: "23",
    title: "MongoDB Complete Course",
    instructor: "Hitesh Choudhary",
    platform: "YouTube",
    duration: "6h 30m",
    rating: 4.6,
    level: "Intermediate",
    category: "programming",
    thumbnail: "from-green-500 to-teal-400",
    url: "https://youtube.com/playlist?list=PLu71Ixkq6Jhnw0fKz0lM3P",
    tags: ["MongoDB", "NoSQL", "Database"],
  },
  {
    id: "24",
    title: "Responsive Web Design Certification",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "300h",
    rating: 4.9,
    level: "Beginner",
    category: "web-dev",
    thumbnail: "from-green-500 to-emerald-400",
    url: "https://youtube.com/playlist?list=PL4cUxeGkcC9h",
    tags: ["HTML", "CSS", "Responsive Design"],
  },
]

const levelColors = {
  Beginner: "bg-emerald-500/15 text-emerald-500 border-emerald-500/20",
  Intermediate: "bg-blue-500/15 text-blue-500 border-blue-500/20",
  Advanced: "bg-violet-500/15 text-violet-500 border-violet-500/20",
}

const platformColors: Record<string, string> = {
  YouTube: "bg-red-500/15 text-red-400 border-red-500/20",
  Coursera: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  Udemy: "bg-purple-500/15 text-purple-400 border-purple-500/20",
  edX: "bg-red-600/15 text-red-300 border-red-600/20",
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3.5 w-3.5 ${
            star <= Math.floor(rating)
              ? "fill-amber-400 text-amber-400"
              : star - 0.5 <= rating
              ? "fill-amber-400/50 text-amber-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
      <span className="ml-1 text-xs font-medium text-muted-foreground">{rating}</span>
    </div>
  )
}

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const } },
}

export default function ResourcesPage() {
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set())

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const filtered = useMemo(() => {
    let result = [...resources]

    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.instructor.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
      )
    }

    if (activeCategory !== "all") {
      result = result.filter((r) => r.category === activeCategory)
    }

    return result
  }, [search, activeCategory])

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Learning Resources
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Curated courses and tutorials to level up your skills
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search courses, topics, or instructors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-white/20 bg-white/10 py-3 pl-11 pr-4 text-sm backdrop-blur-md placeholder:text-muted-foreground focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-white/5"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-8 flex flex-wrap gap-2"
        >
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                activeCategory === cat.value
                  ? "border-violet-500/50 bg-violet-500/15 text-violet-400"
                  : "border-white/10 bg-white/5 text-muted-foreground hover:border-white/20 hover:bg-white/10"
              }`}
            >
              <cat.icon className="h-3.5 w-3.5" />
              {cat.label}
            </button>
          ))}
        </motion.div>

        <p className="mb-4 text-sm text-muted-foreground">
          Showing {filtered.length} resources
        </p>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((resource) => (
              <motion.div
                key={resource.id}
                variants={fadeUp}
                layout
                exit={{ opacity: 0, scale: 0.9 }}
                className="group relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:bg-white/15 hover:shadow-xl hover:shadow-black/5 dark:border-white/10 dark:bg-white/5"
              >
                <div className={`relative flex h-36 items-center justify-center bg-gradient-to-br ${resource.thumbnail}`}>
                  <Play className="h-14 w-14 text-white/80" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <button
                    onClick={() => toggleBookmark(resource.id)}
                    className="absolute right-3 top-3 rounded-full bg-black/30 p-2 backdrop-blur-sm transition-colors hover:bg-black/50"
                  >
                    {bookmarks.has(resource.id) ? (
                      <BookmarkCheck className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Bookmark className="h-4 w-4 text-white/70" />
                    )}
                  </button>
                  <div className="absolute bottom-3 left-3 flex gap-1.5">
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${platformColors[resource.platform] ?? "bg-white/10 text-white"}`}>
                      {resource.platform}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${levelColors[resource.level]}`}>
                      {resource.level}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="mb-1 line-clamp-2 text-sm font-semibold leading-snug">
                    {resource.title}
                  </h3>
                  <p className="mb-3 text-xs text-muted-foreground">{resource.instructor}</p>

                  <RatingStars rating={resource.rating} />

                  <div className="mt-3 flex items-center text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {resource.duration}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {resource.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:from-violet-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-violet-500/25"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Learning
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-muted/50">
              <Search className="h-10 w-10 text-muted-foreground/50" />
            </div>
            <h3 className="mb-1 text-lg font-semibold">No resources found</h3>
            <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
