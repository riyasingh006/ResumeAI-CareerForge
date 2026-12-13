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
  Database,
  Cpu,
  Target,
  Users,
  Rocket,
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
  url: string
  youtubeId?: string
  thumbnail?: string
  tags: string[]
}

const categoryValues = ["all", "programming", "ai-ml", "web-dev", "devops", "dsa", "data", "cs", "interview", "soft-skills", "projects"] as const

const categoryIcons: Record<string, React.ElementType> = {
  all: Filter,
  programming: Code,
  "ai-ml": Brain,
  "web-dev": Code,
  devops: Cloud,
  dsa: BarChart3,
  data: Database,
  cs: Cpu,
  interview: Target,
  "soft-skills": Users,
  projects: Rocket,
}

const categoryLabels: Record<string, string> = {
  all: "All",
  programming: "Programming",
  "ai-ml": "AI/ML",
  "web-dev": "Web Dev",
  devops: "DevOps",
  dsa: "DSA",
  data: "Data & Analytics",
  cs: "CS Fundamentals",
  interview: "Interview Prep",
  "soft-skills": "Soft Skills",
  projects: "Projects",
}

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
    url: "https://www.youtube.com/watch?v=8DvywoWv6fI",
    youtubeId: "8DvywoWv6fI",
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
    url: "https://www.youtube.com/playlist?list=PLu0W_9lII9ahR1blWXxgSlL4y9iQBnLpR",
    youtubeId: "ER9SspLe4Hg",
    tags: ["JavaScript", "ES6", "DOM"],
  },
  {
    id: "3",
    title: "React.js Full Course for Beginners",
    instructor: "Net Ninja",
    platform: "YouTube",
    duration: "11h 20m",
    rating: 4.8,
    level: "Intermediate",
    category: "web-dev",
    url: "https://www.youtube.com/playlist?list=PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d",
    youtubeId: "j942wKiXFu8",
    tags: ["React", "Frontend", "Hooks"],
  },
  {
    id: "4",
    title: "Node.js and Express.js Full Course",
    instructor: "Net Ninja",
    platform: "YouTube",
    duration: "8h 40m",
    rating: 4.7,
    level: "Intermediate",
    category: "web-dev",
    url: "https://www.youtube.com/playlist?list=PL4cUxeGkcC9jsz4LDYc6kv3ymONOKxwBU",
    youtubeId: "zb3Qk8SG5Ms",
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
    url: "https://www.youtube.com/playlist?list=PLgUwDviBIf0p-INQC6rMuzsSmdZ77EcrH",
    youtubeId: "RRVYpIET_RU",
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
    url: "https://www.youtube.com/playlist?list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz",
    youtubeId: "0bHoB32fuj0",
    tags: ["DSA", "Problem Solving"],
  },
  {
    id: "7",
    title: "Algorithms - Abdul Bari",
    instructor: "Abdul Bari",
    platform: "YouTube",
    duration: "25h 00m",
    rating: 4.9,
    level: "Advanced",
    category: "dsa",
    url: "https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O",
    youtubeId: "0IAPZzGSbME",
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
    url: "https://www.youtube.com/playlist?list=PLZoTAELRMXVPBTrWtJkn3wWQxZkmTXGwe",
    youtubeId: "JxgmHe2NyeY",
    tags: ["Machine Learning", "Python", "Scikit-learn"],
  },
  {
    id: "9",
    title: "Deep Learning with TensorFlow",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "2h 45m",
    rating: 4.6,
    level: "Advanced",
    category: "ai-ml",
    url: "https://www.youtube.com/watch?v=qFJeN9V1ZsI",
    youtubeId: "qFJeN9V1ZsI",
    tags: ["Deep Learning", "TensorFlow"],
  },
  {
    id: "10",
    title: "Natural Language Processing Specialization",
    instructor: "Andrew Ng",
    platform: "Coursera",
    duration: "16h 00m",
    rating: 4.7,
    level: "Advanced",
    category: "ai-ml",
    url: "https://www.coursera.org/specializations/natural-language-processing",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~natural-language-processing/XDP~SPECIALIZATION!~natural-language-processing.jpeg",
    tags: ["NLP", "Transformers", "AI"],
  },
  {
    id: "11",
    title: "Generative AI with LLMs",
    instructor: "Andrew Ng",
    platform: "Coursera",
    duration: "8h 00m",
    rating: 4.8,
    level: "Advanced",
    category: "ai-ml",
    url: "https://www.coursera.org/learn/generative-ai-with-llms",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~generative-ai-with-llms/XDP~COURSE!~generative-ai-with-llms.jpeg",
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
    url: "https://www.youtube.com/playlist?list=PLZoTAELRMXVORE4VF7WQ_fAl0L1Gljtar",
    youtubeId: "KmQOlg5YfU0",
    tags: ["LangChain", "LLMs", "RAG"],
  },
  {
    id: "13",
    title: "Docker Tutorial for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "2h 10m",
    rating: 4.7,
    level: "Beginner",
    category: "devops",
    url: "https://www.youtube.com/watch?v=fqMOX6JJhGo",
    youtubeId: "fqMOX6JJhGo",
    tags: ["Docker", "Containers", "DevOps"],
  },
  {
    id: "14",
    title: "AWS Cloud Practitioner Essentials",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "13h 00m",
    rating: 4.6,
    level: "Beginner",
    category: "devops",
    url: "https://www.youtube.com/watch?v=NhDYbskXRgc",
    youtubeId: "NhDYbskXRgc",
    tags: ["AWS", "Cloud", "Certification"],
  },
  {
    id: "15",
    title: "Kubernetes for Beginners",
    instructor: "Kunal Kushwaha",
    platform: "YouTube",
    duration: "1h 45m",
    rating: 4.5,
    level: "Intermediate",
    category: "devops",
    url: "https://www.youtube.com/watch?v=KVBON1lA9N8",
    youtubeId: "KVBON1lA9N8",
    tags: ["Kubernetes", "Containers", "DevOps"],
  },
  {
    id: "16",
    title: "AWS Certified Solutions Architect",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "50h 00m",
    rating: 4.8,
    level: "Advanced",
    category: "devops",
    url: "https://www.youtube.com/watch?v=c3Cn4xYfxJY",
    youtubeId: "c3Cn4xYfxJY",
    tags: ["AWS", "Cloud Architecture"],
  },
  {
    id: "17",
    title: "TypeScript Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "5h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "programming",
    url: "https://www.youtube.com/watch?v=30LWjhZzg50",
    youtubeId: "30LWjhZzg50",
    tags: ["TypeScript", "JavaScript"],
  },
  {
    id: "18",
    title: "Advanced JavaScript Concepts",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 30m",
    rating: 4.8,
    level: "Advanced",
    category: "programming",
    url: "https://www.youtube.com/watch?v=nZ1DMMsyVyI",
    youtubeId: "nZ1DMMsyVyI",
    tags: ["JavaScript", "Advanced", "ES6+"],
  },
  {
    id: "19",
    title: "Git & GitHub Crash Course",
    instructor: "Hitesh Choudhary",
    platform: "YouTube",
    duration: "2h 45m",
    rating: 4.8,
    level: "Beginner",
    category: "devops",
    url: "https://www.youtube.com/watch?v=q8EevlEpQ2A",
    youtubeId: "q8EevlEpQ2A",
    tags: ["Git", "GitHub", "Version Control"],
  },
  {
    id: "20",
    title: "Next.js for Beginners - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=1WmNXEVia8I",
    youtubeId: "1WmNXEVia8I",
    tags: ["Next.js", "React", "SSR"],
  },
  {
    id: "21",
    title: "System Design for Interviews",
    instructor: "Gaurav Sen",
    platform: "YouTube",
    duration: "8h 00m",
    rating: 4.8,
    level: "Advanced",
    category: "dsa",
    url: "https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX",
    youtubeId: "xpDnVSmNFX0",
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
    url: "https://www.youtube.com/playlist?list=PLZoTAELRMXVNUL99R4bDlVYsncUNvwUBB",
    youtubeId: "bPrmA1SEN2k",
    tags: ["Python", "Data Science", "ML"],
  },
  {
    id: "23",
    title: "MongoDB Complete Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "6h 30m",
    rating: 4.6,
    level: "Intermediate",
    category: "programming",
    url: "https://www.youtube.com/watch?v=ofme2o29ngU",
    youtubeId: "ofme2o29ngU",
    tags: ["MongoDB", "NoSQL", "Database"],
  },
  {
    id: "24",
    title: "Responsive Web Design Certification",
    instructor: "freeCodeCamp",
    platform: "freeCodeCamp",
    duration: "300h",
    rating: 4.9,
    level: "Beginner",
    category: "web-dev",
    url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
    thumbnail: "https://img.youtube.com/vi/mU6anWqZJcc/maxresdefault.jpg",
    tags: ["HTML", "CSS", "Responsive Design"],
  },
  {
    id: "25",
    title: "Java Programming for Beginners",
    instructor: "Programming with Mosh",
    platform: "YouTube",
    duration: "9h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=eIrMbAQSU34",
    youtubeId: "eIrMbAQSU34",
    tags: ["Java", "OOP", "Beginner Friendly"],
  },
  {
    id: "26",
    title: "C Programming Full Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "10h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=KJgsSFOSQv0",
    youtubeId: "KJgsSFOSQv0",
    tags: ["C", "Pointers", "Systems Programming"],
  },
  {
    id: "27",
    title: "C++ Programming Course - Beginner to Advanced",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "31h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=vLnPwxZdW4Y",
    youtubeId: "vLnPwxZdW4Y",
    tags: ["C++", "OOP", "STL"],
  },
  {
    id: "28",
    title: "C# Tutorial - Full Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 10m",
    rating: 4.6,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=GhQdlIFylQ8",
    youtubeId: "GhQdlIFylQ8",
    tags: ["C#", ".NET", "OOP"],
  },
  {
    id: "29",
    title: "Go Programming Tutorial - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 30m",
    rating: 4.7,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=YS4e4q9oBaU",
    youtubeId: "YS4e4q9oBaU",
    tags: ["Go", "Backend", "Concurrency"],
  },
  {
    id: "30",
    title: "Rust Programming Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.6,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=zF34dRivLOw",
    youtubeId: "zF34dRivLOw",
    tags: ["Rust", "Systems Programming", "Ownership"],
  },
  {
    id: "31",
    title: "Kotlin Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "2h 20m",
    rating: 4.6,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=EExSSotojVI",
    youtubeId: "EExSSotojVI",
    tags: ["Kotlin", "Android", "JVM"],
  },
  {
    id: "32",
    title: "Swift Programming Tutorial - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 00m",
    rating: 4.6,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=comQ1-x2a1Q",
    youtubeId: "comQ1-x2a1Q",
    tags: ["Swift", "iOS", "Apple"],
  },
  {
    id: "33",
    title: "PHP Programming Language Tutorial",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 10m",
    rating: 4.6,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=OK_JCtrrv-c",
    youtubeId: "OK_JCtrrv-c",
    tags: ["PHP", "Backend", "Web"],
  },
  {
    id: "34",
    title: "Ruby Programming Language - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.6,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=t_ispmWmdjY",
    youtubeId: "t_ispmWmdjY",
    tags: ["Ruby", "Rails", "Web"],
  },
  {
    id: "35",
    title: "Dart Programming Tutorial - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 00m",
    rating: 4.6,
    level: "Beginner",
    category: "programming",
    url: "https://www.youtube.com/watch?v=5xlVP04905w",
    youtubeId: "5xlVP04905w",
    tags: ["Dart", "Flutter", "Mobile"],
  },
  {
    id: "36",
    title: "Python OOP Tutorial Series",
    instructor: "Corey Schafer",
    platform: "YouTube",
    duration: "4h 30m",
    rating: 4.9,
    level: "Intermediate",
    category: "programming",
    url: "https://www.youtube.com/playlist?list=PL-osiE80TeTsqhIuOqDwl9ABEwoiD7eS1",
    youtubeId: "ZDa-Z5JzLYM",
    tags: ["Python", "OOP", "Classes"],
  },
  {
    id: "37",
    title: "Data Structures Easy to Advanced Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "8h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "dsa",
    url: "https://www.youtube.com/watch?v=RBSGKlAvoiM",
    youtubeId: "RBSGKlAvoiM",
    tags: ["Data Structures", "Algorithms", "Interview Prep"],
  },
  {
    id: "38",
    title: "Dynamic Programming - Learn to Solve Algorithmic Problems",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "5h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "dsa",
    url: "https://www.youtube.com/watch?v=oBt53YbR9Kk",
    youtubeId: "oBt53YbR9Kk",
    tags: ["Dynamic Programming", "Memoization", "Interview Prep"],
  },
  {
    id: "39",
    title: "Recursion in Programming - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "1h 45m",
    rating: 4.7,
    level: "Intermediate",
    category: "dsa",
    url: "https://www.youtube.com/watch?v=IJDJ0kBx2LM",
    youtubeId: "IJDJ0kBx2LM",
    tags: ["Recursion", "Algorithms", "Backtracking"],
  },
  {
    id: "40",
    title: "Graph Algorithms for Technical Interviews",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "2h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "dsa",
    url: "https://www.youtube.com/watch?v=tWVWeAqZ0WU",
    youtubeId: "tWVWeAqZ0WU",
    tags: ["Graphs", "BFS", "DFS", "Interview Prep"],
  },
  {
    id: "41",
    title: "Graph Algorithms Crash Course - Java",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "7h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "dsa",
    url: "https://www.youtube.com/watch?v=dS44jZyj5gU",
    youtubeId: "dS44jZyj5gU",
    tags: ["Graphs", "Java", "Algorithms"],
  },
  {
    id: "42",
    title: "Data Structures & Algorithms in Python",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "12h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "dsa",
    url: "https://www.youtube.com/watch?v=pKd0Rpw7O48",
    youtubeId: "pKd0Rpw7O48",
    tags: ["DSA", "Python", "Interview Prep"],
  },
  {
    id: "43",
    title: "Java + DSA + Interview Preparation Course",
    instructor: "Kunal Kushwaha",
    platform: "YouTube",
    duration: "40h 00m",
    rating: 4.9,
    level: "Intermediate",
    category: "dsa",
    url: "https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ",
    youtubeId: "rZ41y93P2Qo",
    tags: ["Java", "DSA", "Interview Prep"],
  },
  {
    id: "44",
    title: "Complete C++ Placement DSA Course",
    instructor: "Love Babbar",
    platform: "YouTube",
    duration: "40h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "dsa",
    url: "https://www.youtube.com/playlist?list=PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA",
    youtubeId: "WQoB2z67hvY",
    tags: ["C++", "DSA", "Placement"],
  },
  {
    id: "45",
    title: "C++ Full Course | Data Structures & Algorithms",
    instructor: "Apna College",
    platform: "YouTube",
    duration: "20h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "dsa",
    url: "https://www.youtube.com/playlist?list=PLfqMhTWNBTe0b2nM6JHVCnAkhQRGiZMSJ",
    youtubeId: "z9bZufPHFLU",
    tags: ["C++", "DSA", "Beginner Friendly"],
  },
  {
    id: "46",
    title: "Machine Learning for Everybody",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "ai-ml",
    url: "https://www.youtube.com/watch?v=i_LwzRVP7bg",
    youtubeId: "i_LwzRVP7bg",
    tags: ["Machine Learning", "Python", "Scikit-learn"],
  },
  {
    id: "47",
    title: "OpenCV Course - Full Tutorial with Python",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 30m",
    rating: 4.7,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://www.youtube.com/watch?v=oXlwWbU8l2o",
    youtubeId: "oXlwWbU8l2o",
    tags: ["Computer Vision", "OpenCV", "Python"],
  },
  {
    id: "48",
    title: "Neural Networks: Zero to Hero",
    instructor: "Andrej Karpathy",
    platform: "YouTube",
    duration: "20h 00m",
    rating: 4.9,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ",
    youtubeId: "VMj-3S1tku0",
    tags: ["Neural Networks", "Deep Learning", "PyTorch"],
  },
  {
    id: "49",
    title: "Machine Learning Fundamentals - StatQuest",
    instructor: "StatQuest with Josh Starmer",
    platform: "YouTube",
    duration: "6h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "ai-ml",
    url: "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF",
    youtubeId: "Gv9_4yMHFhI",
    tags: ["Machine Learning", "Statistics", "Visual Learning"],
  },
  {
    id: "50",
    title: "ChatGPT Prompt Engineering for Developers",
    instructor: "DeepLearning.AI",
    platform: "DeepLearning.AI",
    duration: "1h 00m",
    rating: 4.9,
    level: "Beginner",
    category: "ai-ml",
    url: "https://www.deeplearning.ai/courses/chatgpt-prompt-eng",
    thumbnail:
      "https://home-wordpress.deeplearning.ai/wp-content/uploads/2023/04/DLAI-OAI-Image-Preview.png",
    tags: ["Prompting", "LLMs", "OpenAI"],
  },
  {
    id: "51",
    title: "LangChain for LLM Application Development",
    instructor: "DeepLearning.AI",
    platform: "DeepLearning.AI",
    duration: "1h 30m",
    rating: 4.8,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://learn.deeplearning.ai/courses/langchain",
    thumbnail:
      "https://home-wordpress.deeplearning.ai/wp-content/uploads/2023/05/LangChain-DeepLearning_Short_Courses_Campaign_1200x628.png",
    tags: ["LangChain", "LLMs", "RAG"],
  },
  {
    id: "52",
    title: "Vector Databases: from Embeddings to Applications",
    instructor: "DeepLearning.AI",
    platform: "DeepLearning.AI",
    duration: "1h 30m",
    rating: 4.8,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://learn.deeplearning.ai/courses/vector-databases-embeddings-applications",
    thumbnail:
      "https://home-wordpress.deeplearning.ai/wp-content/uploads/2023/11/DeepLearning_Multi-modal_vector-databases_Banner_2070x1080.png",
    tags: ["Vector Databases", "RAG", "Embeddings"],
  },
  {
    id: "53",
    title: "Multi AI Agent Systems with crewAI",
    instructor: "DeepLearning.AI",
    platform: "DeepLearning.AI",
    duration: "2h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://learn.deeplearning.ai/courses/multi-ai-agent-systems-with-crewai",
    thumbnail:
      "https://home-wordpress.deeplearning.ai/wp-content/uploads/2024/05/V5_DeepLearning_CrewAI_Banner_2070x1080-2.png",
    tags: ["Agents", "crewAI", "Multi-Agent"],
  },
  {
    id: "54",
    title: "Finetuning Large Language Models",
    instructor: "Sharon Zhou",
    platform: "DeepLearning.AI",
    duration: "1h 35m",
    rating: 4.8,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://learn.deeplearning.ai/courses/finetuning-large-language-models",
    thumbnail:
      "https://home-wordpress.deeplearning.ai/wp-content/uploads/2023/08/13_finetuning-large-language-models.jpg",
    tags: ["Fine-tuning", "LoRA", "LLMs"],
  },
  {
    id: "55",
    title: "Mathematics for Machine Learning and Data Science",
    instructor: "DeepLearning.AI",
    platform: "DeepLearning.AI",
    duration: "12h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://www.deeplearning.ai/specializations/mathematics-for-machine-learning-and-data-science",
    thumbnail:
      "https://home-wordpress.deeplearning.ai/wp-content/uploads/2022/12/DL_WebPreview_Option1_1200x628.png",
    tags: ["Math", "Linear Algebra", "Probability"],
  },
  {
    id: "56",
    title: "Generative AI for Everyone",
    instructor: "DeepLearning.AI",
    platform: "DeepLearning.AI",
    duration: "5h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "ai-ml",
    url: "https://www.deeplearning.ai/courses/generative-ai-for-everyone/",
    thumbnail:
      "https://home-wordpress.deeplearning.ai/wp-content/uploads/2023/10/NoTagline2_Generative_AI_for_Everyone_Banner_2070x1080_F-1.png",
    tags: ["GenAI", "LLMs", "AI"],
  },
  {
    id: "57",
    title: "Machine Learning Specialization",
    instructor: "Andrew Ng",
    platform: "Coursera",
    duration: "60h 00m",
    rating: 4.9,
    level: "Beginner",
    category: "ai-ml",
    url: "https://www.coursera.org/learn/machine-learning",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~machine-learning/XDP~COURSE!~machine-learning.jpeg",
    tags: ["Machine Learning", "Regression", "Classification"],
  },
  {
    id: "58",
    title: "Deep Learning Specialization",
    instructor: "Andrew Ng",
    platform: "Coursera",
    duration: "6 months",
    rating: 4.9,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://www.coursera.org/specializations/deep-learning",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~deep-learning/XDP~SPECIALIZATION!~deep-learning.jpeg",
    tags: ["Deep Learning", "Neural Networks", "CNN"],
  },
  {
    id: "59",
    title: "AI For Everyone",
    instructor: "Andrew Ng",
    platform: "Coursera",
    duration: "10h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "ai-ml",
    url: "https://www.coursera.org/learn/ai-for-everyone",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~ai-for-everyone/XDP~COURSE!~ai-for-everyone.jpeg",
    tags: ["AI", "Business", "Strategy"],
  },
  {
    id: "60",
    title: "Google Machine Learning Crash Course",
    instructor: "Google",
    platform: "Website",
    duration: "15h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "ai-ml",
    url: "https://developers.google.com/machine-learning/crash-course",
    thumbnail:
      "https://developers.google.com/static/machine-learning/crash-course/images/MLCC_Linear_Regression_no_text_1440.png",
    tags: ["Machine Learning", "TensorFlow", "Google"],
  },
  {
    id: "61",
    title: "HTML Full Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 30m",
    rating: 4.8,
    level: "Beginner",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=pQN-pnXPaVg",
    youtubeId: "pQN-pnXPaVg",
    tags: ["HTML", "Frontend", "Beginner Friendly"],
  },
  {
    id: "62",
    title: "CSS Full Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "6h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=1Rs2ND1ryYc",
    youtubeId: "1Rs2ND1ryYc",
    tags: ["CSS", "Frontend", "Responsive"],
  },
  {
    id: "63",
    title: "Vue.js Full Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=FXpIoQ_rT_c",
    youtubeId: "FXpIoQ_rT_c",
    tags: ["Vue", "Frontend", "Composition API"],
  },
  {
    id: "64",
    title: "Angular for Beginners Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=3qBXWUpoPHo",
    youtubeId: "3qBXWUpoPHo",
    tags: ["Angular", "Frontend", "TypeScript"],
  },
  {
    id: "65",
    title: "GraphQL Full Course - Beginner to Advanced",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 00m",
    rating: 4.6,
    level: "Beginner",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=ed8SzALpx1Q",
    youtubeId: "ed8SzALpx1Q",
    tags: ["GraphQL", "API", "Apollo"],
  },
  {
    id: "66",
    title: "MERN Stack Full Tutorial",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "12h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=7CqJlxBYj-M",
    youtubeId: "7CqJlxBYj-M",
    tags: ["MongoDB", "Express", "React", "Node"],
  },
  {
    id: "67",
    title: "Node.js and Express.js - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "8h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=Oe421EPjeBE",
    youtubeId: "Oe421EPjeBE",
    tags: ["Node.js", "Express", "Backend"],
  },
  {
    id: "68",
    title: "Next.js Crash Course",
    instructor: "Traversy Media",
    platform: "YouTube",
    duration: "2h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=mTz0GXj8NN0",
    youtubeId: "mTz0GXj8NN0",
    tags: ["Next.js", "React", "SSR"],
  },
  {
    id: "69",
    title: "Redis Crash Course",
    instructor: "Traversy Media",
    platform: "YouTube",
    duration: "1h 00m",
    rating: 4.6,
    level: "Intermediate",
    category: "web-dev",
    url: "https://www.youtube.com/watch?v=Hbt56gFj998",
    youtubeId: "Hbt56gFj998",
    tags: ["Redis", "Cache", "NoSQL"],
  },
  {
    id: "70",
    title: "Vue 3 Tutorial Series",
    instructor: "Net Ninja",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "web-dev",
    url: "https://www.youtube.com/playlist?list=PL4cUxeGkcC9hYYGbV60Vq3IXYNfDk8At1",
    youtubeId: "YrxBCBibVo0",
    tags: ["Vue", "Frontend", "Options API"],
  },
  {
    id: "71",
    title: "React Redux & Firebase App Tutorial",
    instructor: "Net Ninja",
    platform: "YouTube",
    duration: "9h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "web-dev",
    url: "https://www.youtube.com/playlist?list=PL4cUxeGkcC9iWstfXntcj8f-dFZ4UtlN3",
    youtubeId: "Oi4v5uxTY5o",
    tags: ["React", "Redux", "Firebase"],
  },
  {
    id: "72",
    title: "The Odin Project - Full Stack Curriculum",
    instructor: "Open Source Community",
    platform: "Website",
    duration: "300h",
    rating: 4.9,
    level: "Beginner",
    category: "web-dev",
    url: "https://www.theodinproject.com",
    thumbnail: "https://www.theodinproject.com/assets/og-logo-2bdf3a30.png",
    tags: ["Full Stack", "JavaScript", "HTML", "CSS"],
  },
  {
    id: "73",
    title: "Full Stack Open",
    instructor: "University of Helsinki",
    platform: "Website",
    duration: "120h",
    rating: 4.8,
    level: "Intermediate",
    category: "web-dev",
    url: "https://fullstackopen.com/en",
    thumbnail:
      "https://fullstackopen.com/static/EYE_green_wide-0a72f74a959f54d0f3e4bb8c67f6f158.jpg",
    tags: ["React", "Node", "TypeScript", "GraphQL"],
  },
  {
    id: "74",
    title: "GitHub Actions - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "1h 30m",
    rating: 4.7,
    level: "Intermediate",
    category: "devops",
    url: "https://www.youtube.com/watch?v=R8_veQiYBjI",
    youtubeId: "R8_veQiYBjI",
    tags: ["GitHub Actions", "CI/CD", "Automation"],
  },
  {
    id: "75",
    title: "Terraform - Full Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 30m",
    rating: 4.8,
    level: "Intermediate",
    category: "devops",
    url: "https://www.youtube.com/watch?v=SLB_c_ayRMo",
    youtubeId: "SLB_c_ayRMo",
    tags: ["Terraform", "IaC", "AWS"],
  },
  {
    id: "76",
    title: "Ansible Tutorial - Full Course for Beginners",
    instructor: "Pythoholic",
    platform: "YouTube",
    duration: "2h 38m",
    rating: 4.6,
    level: "Beginner",
    category: "devops",
    url: "https://www.youtube.com/watch?v=MNGfPn0Yvs8",
    youtubeId: "MNGfPn0Yvs8",
    tags: ["Ansible", "Automation", "IaC"],
  },
  {
    id: "77",
    title: "Azure Fundamentals Certification (AZ-900)",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "8h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "devops",
    url: "https://www.youtube.com/watch?v=5abffC-K40c",
    youtubeId: "5abffC-K40c",
    tags: ["Azure", "Cloud", "Certification"],
  },
  {
    id: "78",
    title: "GCP Associate Cloud Engineer Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "9h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "devops",
    url: "https://www.youtube.com/watch?v=jpno8FSqpc8",
    youtubeId: "jpno8FSqpc8",
    tags: ["GCP", "Cloud", "Certification"],
  },
  {
    id: "79",
    title: "Kubernetes - Full Course for Beginners",
    instructor: "TechWorld with Nana",
    platform: "YouTube",
    duration: "5h 00m",
    rating: 4.8,
    level: "Intermediate",
    category: "devops",
    url: "https://www.youtube.com/watch?v=X48VuDVv0do",
    youtubeId: "X48VuDVv0do",
    tags: ["Kubernetes", "Containers", "DevOps"],
  },
  {
    id: "80",
    title: "Jenkins - Full Course for Beginners",
    instructor: "TechWorld with Nana",
    platform: "YouTube",
    duration: "7h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "devops",
    url: "https://www.youtube.com/watch?v=6YZvp2GwT0A",
    youtubeId: "6YZvp2GwT0A",
    tags: ["Jenkins", "CI/CD", "DevOps"],
  },
  {
    id: "81",
    title: "Prometheus Monitoring Tutorial",
    instructor: "TechWorld with Nana",
    platform: "YouTube",
    duration: "25m",
    rating: 4.7,
    level: "Intermediate",
    category: "devops",
    url: "https://www.youtube.com/watch?v=QoDqxm7ybLc",
    youtubeId: "QoDqxm7ybLc",
    tags: ["Prometheus", "Grafana", "Monitoring"],
  },
  {
    id: "82",
    title: "Introduction to Linux",
    instructor: "Linux Foundation",
    platform: "edX",
    duration: "50h",
    rating: 4.8,
    level: "Beginner",
    category: "devops",
    url: "https://www.edx.org/learn/linux/the-linux-foundation-introduction-to-linux",
    thumbnail:
      "https://prod-discovery.edx-cdn.org/organization/logos/4d254841-5cc9-4174-a28d-5b4f823c0122-51c34231df61.png",
    tags: ["Linux", "CLI", "SysAdmin"],
  },
  {
    id: "83",
    title: "Data Analysis with Python - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "10h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/watch?v=r-uOLxNrNk8",
    youtubeId: "r-uOLxNrNk8",
    tags: ["Python", "Pandas", "Data Analysis"],
  },
  {
    id: "84",
    title: "Pandas for Data Science - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "2h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "data",
    url: "https://www.youtube.com/watch?v=vmEHCJofslg",
    youtubeId: "vmEHCJofslg",
    tags: ["Pandas", "DataFrames", "Data Science"],
  },
  {
    id: "85",
    title: "NumPy Full Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "2h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/watch?v=QUT1VHiLmmI",
    youtubeId: "QUT1VHiLmmI",
    tags: ["NumPy", "Arrays", "Python"],
  },
  {
    id: "86",
    title: "Excel Full Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "3h 00m",
    rating: 4.6,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/watch?v=Vl0H-qTclOg",
    youtubeId: "Vl0H-qTclOg",
    tags: ["Excel", "Spreadsheets", "Formulas"],
  },
  {
    id: "87",
    title: "Power BI for Data Analytics - Full Course",
    instructor: "Luke Barousse",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/watch?v=FwjaHCVNBWA",
    youtubeId: "FwjaHCVNBWA",
    tags: ["Power BI", "Data Visualization", "Business Intelligence"],
  },
  {
    id: "88",
    title: "Data Engineering Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "8h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/watch?v=PHsC_t0j1dU",
    youtubeId: "PHsC_t0j1dU",
    tags: ["Data Engineering", "ETL", "Data Pipelines"],
  },
  {
    id: "89",
    title: "PySpark Big Data Tutorial",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "data",
    url: "https://www.youtube.com/watch?v=_C8kWso4ne4",
    youtubeId: "_C8kWso4ne4",
    tags: ["PySpark", "Big Data", "Spark"],
  },
  {
    id: "90",
    title: "Statistics Fundamentals - StatQuest",
    instructor: "StatQuest with Josh Starmer",
    platform: "YouTube",
    duration: "5h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9",
    youtubeId: "qBigTkBLU6g",
    tags: ["Statistics", "Probability", "Visual Learning"],
  },
  {
    id: "91",
    title: "Data Visualization Specialization",
    instructor: "University of Illinois",
    platform: "Coursera",
    duration: "24h",
    rating: 4.6,
    level: "Intermediate",
    category: "data",
    url: "https://www.coursera.org/specializations/data-visualization",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~data-visualization/XDP~SPECIALIZATION!~data-visualization.jpeg",
    tags: ["Data Visualization", "Tableau", "Charts"],
  },
  {
    id: "92",
    title: "Data Engineering with Python and AI/LLMs",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "data",
    url: "https://www.youtube.com/watch?v=T23Bs75F7ZQ",
    youtubeId: "T23Bs75F7ZQ",
    tags: ["Data Engineering", "AI", "LLMs"],
  },
  {
    id: "93",
    title: "SQL Tutorial - Full Database Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
    youtubeId: "HXV3zeQKqGY",
    tags: ["SQL", "Databases", "Queries"],
  },
  {
    id: "94",
    title: "PostgreSQL Tutorial - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.8,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/watch?v=qw--VYLpxG4",
    youtubeId: "qw--VYLpxG4",
    tags: ["PostgreSQL", "SQL", "Relational DB"],
  },
  {
    id: "95",
    title: "MySQL Database - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "data",
    url: "https://www.youtube.com/watch?v=7S_tz1z_5bA",
    youtubeId: "7S_tz1z_5bA",
    tags: ["MySQL", "SQL", "Relational DB"],
  },
  {
    id: "96",
    title: "Computer Networking - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "25h",
    rating: 4.8,
    level: "Intermediate",
    category: "cs",
    url: "https://www.youtube.com/watch?v=qiQR5rTSshw",
    youtubeId: "qiQR5rTSshw",
    tags: ["Networking", "TCP/IP", "CompTIA"],
  },
  {
    id: "97",
    title: "Object Oriented Programming in C++",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "4h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "cs",
    url: "https://www.youtube.com/watch?v=wN0x9eZLix4",
    youtubeId: "wN0x9eZLix4",
    tags: ["OOP", "C++", "Classes"],
  },
  {
    id: "98",
    title: "Operating Systems - Neso Academy",
    instructor: "Neso Academy",
    platform: "YouTube",
    duration: "25h",
    rating: 4.7,
    level: "Intermediate",
    category: "cs",
    url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O",
    youtubeId: "vBURTt97EkA",
    tags: ["OS", "Processes", "Memory Management"],
  },
  {
    id: "99",
    title: "Database Management Systems - Neso Academy",
    instructor: "Neso Academy",
    platform: "YouTube",
    duration: "20h",
    rating: 4.7,
    level: "Intermediate",
    category: "cs",
    url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRi_CUQ-FXxgzKQ1dwr_ZJWZ",
    youtubeId: "OMwgGL3lHlI",
    tags: ["DBMS", "Relational Model", "SQL"],
  },
  {
    id: "100",
    title: "Databases In-Depth - Complete Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "8h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "cs",
    url: "https://www.youtube.com/watch?v=pPqazMTzNOM",
    youtubeId: "pPqazMTzNOM",
    tags: ["Databases", "Storage", "Indexing"],
  },
  {
    id: "101",
    title: "System Design Concepts - Full Course",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "1h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "cs",
    url: "https://www.youtube.com/watch?v=ncHmEUmJZf4",
    youtubeId: "ncHmEUmJZf4",
    tags: ["System Design", "Architecture", "Scaling"],
  },
  {
    id: "102",
    title: "Distributed Systems in One Lesson",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "1h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "cs",
    url: "https://www.youtube.com/watch?v=UEAMfLPZZhE",
    youtubeId: "UEAMfLPZZhE",
    tags: ["Distributed Systems", "Networking"],
  },
  {
    id: "103",
    title: "Operating Systems Course for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "2h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "cs",
    url: "https://www.youtube.com/watch?v=yK1uBHPdp30",
    youtubeId: "yK1uBHPdp30",
    tags: ["OS", "Kernels", "Processes"],
  },
  {
    id: "104",
    title: "NeetCode Roadmap - DSA Practice",
    instructor: "NeetCode",
    platform: "Website",
    duration: "40h",
    rating: 4.9,
    level: "Intermediate",
    category: "interview",
    url: "https://neetcode.io/roadmap",
    thumbnail: "https://neetcode.io/og.png",
    tags: ["DSA", "LeetCode", "Roadmap"],
  },
  {
    id: "105",
    title: "LeetCode Top Interview 150",
    instructor: "LeetCode",
    platform: "Website",
    duration: "50h",
    rating: 4.8,
    level: "Intermediate",
    category: "interview",
    url: "https://leetcode.com/studyplan/top-interview-150/",
    thumbnail:
      "https://assets.leetcode.com/static_assets/others/Top_Interview_150_static_cover_picture.png",
    tags: ["LeetCode", "Interview Prep", "DSA"],
  },
  {
    id: "106",
    title: "LeetCode Top SQL 50",
    instructor: "LeetCode",
    platform: "Website",
    duration: "20h",
    rating: 4.7,
    level: "Intermediate",
    category: "interview",
    url: "https://leetcode.com/studyplan/top-sql-50/",
    thumbnail: "https://assets.leetcode.com/static_assets/others/Top_SQL_50_static_cover_picture.png",
    tags: ["SQL", "Interview Prep"],
  },
  {
    id: "107",
    title: "Coding Interview University",
    instructor: "jwasham",
    platform: "GitHub",
    duration: "300h",
    rating: 4.8,
    level: "Intermediate",
    category: "interview",
    url: "https://github.com/jwasham/coding-interview-university",
    thumbnail:
      "https://repository-images.githubusercontent.com/60493101/4ed59900-87ab-11ea-9e39-99741f040a83",
    tags: ["Interview Prep", "Study Plan", "DSA"],
  },
  {
    id: "108",
    title: "Tech Interview Handbook",
    instructor: "Open Source Community",
    platform: "Website",
    duration: "30h",
    rating: 4.8,
    level: "Beginner",
    category: "interview",
    url: "https://www.techinterviewhandbook.org",
    thumbnail: "https://www.techinterviewhandbook.org/social/coding-interview-prep.png",
    tags: ["Interview Prep", "Behavioral", "Resume"],
  },
  {
    id: "109",
    title: "System Design Primer",
    instructor: "donnemartin",
    platform: "GitHub",
    duration: "100h",
    rating: 4.9,
    level: "Intermediate",
    category: "interview",
    url: "https://github.com/donnemartin/system-design-primer",
    thumbnail:
      "https://opengraph.githubassets.com/0a7001bc0a28b2ea737733d59809f7af4efd38b3e1218eb60906d2f7916affcb/donnemartin/system-design-primer",
    tags: ["System Design", "Architecture", "Interview Prep"],
  },
  {
    id: "110",
    title: "Successful Interviewing",
    instructor: "University of Maryland",
    platform: "Coursera",
    duration: "20h",
    rating: 4.6,
    level: "Beginner",
    category: "interview",
    url: "https://www.coursera.org/learn/successful-interviewing",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~successful-interviewing/XDP~COURSE!~successful-interviewing.jpeg",
    tags: ["Interviews", "Career", "Communication"],
  },
  {
    id: "111",
    title: "DSA Self Paced Course",
    instructor: "GeeksforGeeks",
    platform: "Website",
    duration: "60h",
    rating: 4.7,
    level: "Intermediate",
    category: "interview",
    url: "https://www.geeksforgeeks.org/courses/dsa-self-paced",
    thumbnail: "https://media.geeksforgeeks.org/wp-content/cdn-uploads/gfg_200x200-min.png",
    tags: ["DSA", "Self Paced", "Interview Prep"],
  },
  {
    id: "112",
    title: "Career Success Specialization",
    instructor: "UC Irvine",
    platform: "Coursera",
    duration: "30h",
    rating: 4.7,
    level: "Beginner",
    category: "soft-skills",
    url: "https://www.coursera.org/specializations/career-success",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~career-success/XDP~SPECIALIZATION!~career-success.jpeg",
    tags: ["Career", "Communication", "Leadership"],
  },
  {
    id: "113",
    title: "Public Speaking",
    instructor: "University of Washington",
    platform: "Coursera",
    duration: "20h",
    rating: 4.7,
    level: "Beginner",
    category: "soft-skills",
    url: "https://www.coursera.org/learn/public-speaking",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~public-speaking/XDP~COURSE!~public-speaking.jpeg",
    tags: ["Public Speaking", "Communication"],
  },
  {
    id: "114",
    title: "Business English: Management and Leadership",
    instructor: "Arizona State University",
    platform: "Coursera",
    duration: "25h",
    rating: 4.6,
    level: "Intermediate",
    category: "soft-skills",
    url: "https://www.coursera.org/learn/management-leadership-english",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~management-leadership-english/XDP~COURSE!~management-leadership-english.jpeg",
    tags: ["English", "Business", "Leadership"],
  },
  {
    id: "115",
    title: "Successful Negotiation",
    instructor: "University of Michigan",
    platform: "Coursera",
    duration: "15h",
    rating: 4.8,
    level: "Beginner",
    category: "soft-skills",
    url: "https://www.coursera.org/learn/negotiation",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~negotiation/XDP~COURSE!~negotiation.jpeg",
    tags: ["Negotiation", "Communication"],
  },
  {
    id: "116",
    title: "Business Writing",
    instructor: "UC Irvine",
    platform: "Coursera",
    duration: "20h",
    rating: 4.6,
    level: "Beginner",
    category: "soft-skills",
    url: "https://www.coursera.org/learn/business-writing",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~business-writing/XDP~COURSE!~business-writing.jpeg",
    tags: ["Business Writing", "Communication"],
  },
  {
    id: "117",
    title: "Improving Communication Skills",
    instructor: "University of Pennsylvania",
    platform: "Coursera",
    duration: "15h",
    rating: 4.8,
    level: "Beginner",
    category: "soft-skills",
    url: "https://www.coursera.org/learn/wharton-communication-skills",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~wharton-communication-skills/XDP~COURSE!~wharton-communication-skills.jpeg",
    tags: ["Communication", "Wharton", "Soft Skills"],
  },
  {
    id: "118",
    title: "Critical Thinking Skills for University Success",
    instructor: "University of Sydney",
    platform: "Coursera",
    duration: "20h",
    rating: 4.6,
    level: "Beginner",
    category: "soft-skills",
    url: "https://www.coursera.org/learn/critical-thinking-skills",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~critical-thinking-skills/XDP~COURSE!~critical-thinking-skills.jpeg",
    tags: ["Critical Thinking", "Problem Solving"],
  },
  {
    id: "119",
    title: "Leadership and Emotional Intelligence",
    instructor: "Technion",
    platform: "Coursera",
    duration: "20h",
    rating: 4.6,
    level: "Intermediate",
    category: "soft-skills",
    url: "https://www.coursera.org/learn/emotional-intelligence-leadership",
    thumbnail:
      "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~emotional-intelligence-leadership/XDP~COURSE!~emotional-intelligence-leadership.jpeg",
    tags: ["Leadership", "Emotional Intelligence"],
  },
  {
    id: "120",
    title: "Python Projects for Beginners",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "9h 00m",
    rating: 4.7,
    level: "Beginner",
    category: "projects",
    url: "https://www.youtube.com/watch?v=NpmFbWO6HPU",
    youtubeId: "NpmFbWO6HPU",
    tags: ["Python", "Projects", "Portfolio"],
  },
  {
    id: "121",
    title: "Build 15 JavaScript Projects",
    instructor: "freeCodeCamp",
    platform: "YouTube",
    duration: "15h 00m",
    rating: 4.7,
    level: "Intermediate",
    category: "projects",
    url: "https://www.youtube.com/watch?v=3PHXvlpOkf4",
    youtubeId: "3PHXvlpOkf4",
    tags: ["JavaScript", "Projects", "DOM"],
  },
  {
    id: "122",
    title: "Frontend Mentor - Practice Projects",
    instructor: "Frontend Mentor",
    platform: "Website",
    duration: "200h",
    rating: 4.8,
    level: "Beginner",
    category: "projects",
    url: "https://www.frontendmentor.io",
    thumbnail: "https://res.cloudinary.com/dz209s6jk/image/upload/v1756397300/Meta/meta-default.webp",
    tags: ["HTML", "CSS", "Practice", "Portfolio"],
  },
  {
    id: "123",
    title: "Project Based Learning - Curated Tutorials",
    instructor: "practical-tutorials",
    platform: "GitHub",
    duration: "100h",
    rating: 4.8,
    level: "Intermediate",
    category: "projects",
    url: "https://github.com/practical-tutorials/project-based-learning",
    thumbnail:
      "https://opengraph.githubassets.com/2622b2fa53695ed8594413f11e7a4167819a94c3e3f05e09fbe9da194818e249/practical-tutorials/project-based-learning",
    tags: ["Projects", "Tutorials", "Portfolio"],
  },
  {
    id: "124",
    title: "App Ideas Collection",
    instructor: "florinpop17",
    platform: "GitHub",
    duration: "50h",
    rating: 4.7,
    level: "Beginner",
    category: "projects",
    url: "https://github.com/florinpop17/app-ideas",
    thumbnail:
      "https://opengraph.githubassets.com/614ad146730040cb2ea73c53d5e99515023dc0dd8ef98c366b52027ef5b6b6a4/florinpop17/app-ideas",
    tags: ["Project Ideas", "Practice"],
  },
  {
    id: "125",
    title: "Kaggle Learn - Data Science Courses",
    instructor: "Kaggle",
    platform: "Website",
    duration: "40h",
    rating: 4.8,
    level: "Beginner",
    category: "projects",
    url: "https://www.kaggle.com/learn",
    thumbnail: "https://www.kaggle.com/static/images/coursera/learn.png",
    tags: ["Data Science", "Practice", "Competitions"],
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

const categoryGradients: Record<string, string> = {
  programming: "from-blue-500 to-cyan-400",
  "ai-ml": "from-purple-500 to-violet-400",
  "web-dev": "from-cyan-500 to-blue-400",
  devops: "from-orange-500 to-amber-400",
  dsa: "from-violet-500 to-purple-400",
  data: "from-emerald-500 to-teal-400",
  cs: "from-amber-500 to-orange-400",
  interview: "from-rose-500 to-pink-400",
  "soft-skills": "from-sky-500 to-indigo-400",
  projects: "from-fuchsia-500 to-pink-400",
}

function getYouTubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, "")
    if (host === "youtu.be") {
      return parsed.pathname.split("/")[1] || null
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      return parsed.searchParams.get("v")
    }
  } catch {
    return null
  }
  return null
}

function getResourceThumbnailSources(resource: Resource): string[] {
  const sources: string[] = []
  const id = resource.youtubeId ?? getYouTubeVideoId(resource.url)
  if (id) {
    sources.push(`https://img.youtube.com/vi/${id}/maxresdefault.jpg`)
    sources.push(`https://img.youtube.com/vi/${id}/hqdefault.jpg`)
  }
  if (resource.thumbnail) {
    sources.push(resource.thumbnail)
  }
  return sources
}

function ResourceThumbnail({ resource }: { resource: Resource }) {
  const sources = useMemo(() => getResourceThumbnailSources(resource), [resource])
  const [index, setIndex] = useState(0)
  const gradient = categoryGradients[resource.category] ?? "from-slate-500 to-slate-400"
  const src = index < sources.length ? sources[index] : null

  const handleImgError = () => {
    setIndex((prev) => (prev + 1 < sources.length ? prev + 1 : sources.length))
  }

  return (
    <div className={`relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-gradient-to-br ${gradient}`}>
      {src && (
        <img
          key={src}
          src={src}
          alt={resource.title}
          loading="lazy"
          onError={handleImgError}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/20" />
      {resource.url && (
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${resource.title}`}
          className="absolute inset-0 z-10 flex items-center justify-center"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-white/20 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
            <Play className="h-6 w-6 text-white" />
          </span>
        </a>
      )}
    </div>
  )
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
          r.platform.toLowerCase().includes(q) ||
          (categoryLabels[r.category] ?? "").toLowerCase().includes(q) ||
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
            {"Learning Resources"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {"Curated courses and tutorials to level up your skills"}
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
              placeholder={"Search courses, topics, or instructors..."}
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
          {categoryValues.map((catValue) => {
            const CatIcon = categoryIcons[catValue]
            return (
              <button
                key={catValue}
                onClick={() => setActiveCategory(catValue)}
                className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                  activeCategory === catValue
                    ? "border-violet-500/50 bg-violet-500/15 text-violet-400"
                    : "border-white/10 bg-white/5 text-muted-foreground hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <CatIcon className="h-3.5 w-3.5" />
                {categoryLabels[catValue]}
              </button>
            )
          })}
        </motion.div>

        <p className="mb-4 text-sm text-muted-foreground">
          {`Showing ${filtered.length} resources`}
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
                <div className="relative">
                  <ResourceThumbnail resource={resource} />
                  <button
                    onClick={() => toggleBookmark(resource.id)}
                    aria-label={bookmarks.has(resource.id) ? "Remove bookmark" : "Add bookmark"}
                    className="absolute right-3 top-3 z-20 rounded-full bg-black/40 p-2 backdrop-blur-sm transition-colors hover:bg-black/60"
                  >
                    {bookmarks.has(resource.id) ? (
                      <BookmarkCheck className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Bookmark className="h-4 w-4 text-white/80" />
                    )}
                  </button>
                  <div className="pointer-events-none absolute bottom-3 left-3 z-20 flex gap-1.5">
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

                  {resource.url ? (
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:from-violet-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-violet-500/25"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {"Start Learning"}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                      {"Resource unavailable"}
                    </span>
                  )}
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
            <h3 className="mb-1 text-lg font-semibold">{"No resources found"}</h3>
            <p className="text-sm text-muted-foreground">{"Try adjusting your search or filters"}</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
