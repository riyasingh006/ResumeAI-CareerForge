import type { KeywordDensity } from "@/types"

// ─── Action Verbs ───────────────────────────────────────────────────────────

export const ACTION_VERBS: string[] = [
  "Accelerated", "Achieved", "Acquired", "Adapted", "Addressed", "Administered",
  "Advanced", "Advocated", "Analyzed", "Applied", "Approved", "Architected",
  "Assembled", "Assessed", "Assigned", "Assisted", "Audited", "Automated",
  "Built", "Calculated", "Campaigned", "Centralized", "Chaired", "Championed",
  "Clarified", "Collaborated", "Consolidated", "Constructed", "Consulted",
  "Contributed", "Coordinated", "Counselled", "Created", "Critiqued", "Customized",
  "Decreased", "Defined", "Delivered", "Demonstrated", "Designed", "Detected",
  "Developed", "Devised", "Directed", "Discovered", "Distributed", "Doubled",
  "Drafted", "Drove", "Earned", "Edited", "Educated", "Eliminated", "Emphasized",
  "Enabled", "Encouraged", "Engineered", "Enhanced", "Established", "Evaluated",
  "Exceeded", "Executed", "Expanded", "Expedited", "Facilitated", "Finalized",
  "Focused", "Forecasted", "Formulated", "Founded", "Generated", "Grew",
  "Guided", "Handled", "Headed", "Identified", " Implemented", "Improved",
  "Increased", "Influenced", "Initiated", "Innovated", "Integrated", "Introduced",
  "Invented", "Investigated", "Justified", "Launched", "Led", "Leveraged",
  "Managed", "Maximized", "Mentored", "Merged", "Migrated", "Minimized",
  "Modernized", "Monitored", "Negotiated", "Obtained", "Operated", "Optimized",
  "Orchestrated", "Oversaw", "Partnered", "Performed", "Pioneered", "Planned",
  "Prioritized", "Produced", "Programmed", "Proposed", "Proved", "Provided",
  "Published", "Purchased", "Raised", "Ranked", "Rationalized", "Received",
  "Recommended", "Reconciled", "Redesigned", "Reduced", "Refactored", "Reinforced",
  "Reorganized", "Replaced", "Resolved", "Restructured", "Retrieved", "Revamped",
  "Reviewed", "Revitalized", "Saved", "Secured", "Selected", "Served",
  "Simplified", "Solved", "Specified", "Standardized", "Streamlined", "Strengthened",
  "Structured", "Suggested", "Supervised", "Supported", "Surpassed", "Sustained",
  "Synthesized", "Targeted", "Taught", "Tested", "Trained", "Transformed",
  "Troubleshot", "Uncovered", "Unified", "Updated", "Upgraded", "Validated",
  "Visualized", "Won", "Yielded",
]

// ─── Technical Skills Database ──────────────────────────────────────────────

export const TECHNICAL_SKILLS_DB: Record<string, string[]> = {
  Languages: [
    "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "Go", "Rust",
    "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R", "MATLAB", "Perl", "Lua",
    "Dart", "Elixir", "Haskell", "Clojure", "Groovy", "Objective-C", "Bash",
    "PowerShell", "SQL", "HTML", "CSS", "Sass", "Less",
  ],
  "Frontend Frameworks": [
    "React", "Next.js", "Vue.js", "Angular", "Svelte", "Nuxt.js", "Gatsby",
    "Remix", "Astro", "SolidJS", "Preact", "jQuery", "Bootstrap", "Tailwind CSS",
    "Material UI", "Chakra UI", "Ant Design", "Shadcn/UI", "Radix UI",
    "Framer Motion", "Redux", "Zustand", "Recoil", "MobX", "Webpack", "Vite",
  ],
  "Backend Frameworks": [
    "Node.js", "Express.js", "Fastify", "NestJS", "Koa.js", "Django", "Flask",
    "FastAPI", "Spring Boot", "ASP.NET", "Ruby on Rails", "Laravel", "Gin",
    "Actix", "Phoenix", "Echo", "Chi", "Fiber", "Strapi", "Hasura",
    "tRPC", "GraphQL", "gRPC", "Socket.io",
  ],
  Databases: [
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "Elasticsearch",
    "DynamoDB", "Cassandra", "CouchDB", "Neo4j", "InfluxDB", "Firebase",
    "Supabase", "PlanetScale", "TimescaleDB", "ClickHouse", "MariaDB",
    "RethinkDB", "Pinecone", "Weaviate", "ChromaDB", "FaunaDB", "Convex",
  ],
  "Cloud & DevOps": [
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Ansible",
    "Jenkins", "GitHub Actions", "GitLab CI", "CircleCI", "Travis CI",
    "Nginx", "Apache", "Vagrant", "Prometheus", "Grafana", "Datadog",
    "New Relic", "Sentry", "CloudFormation", "Pulumi", "ArgoCD", "Helm",
    "Serverless Framework", "Cloudflare Workers", "Vercel", "Netlify", "Heroku",
  ],
  "AI/ML": [
    "TensorFlow", "PyTorch", "Keras", "Scikit-learn", "Pandas", "NumPy",
    "OpenCV", "NLTK", "spaCy", "Hugging Face", "LangChain", "LlamaIndex",
    "XGBoost", "LightGBM", "JAX", "FastAI", "ONNX", "MLflow", "Weights & Biases",
    "OpenAI API", "Anthropic API", "Replicate", "DALL-E", "Stable Diffusion",
    "RAG", "Vector Databases", "Fine-tuning", "Transfer Learning",
  ],
  Testing: [
    "Jest", "Mocha", "Chai", "Cypress", "Playwright", "Selenium", "Pytest",
    "JUnit", "TestNG", "RSpec", "Postman", "K6", "JMeter", "Vitest",
    "React Testing Library", "Enzyme", "Supertest", "Storybook", "MSW",
    "TDD", "BDD",
  ],
  "Data & Analytics": [
    "Apache Spark", "Apache Kafka", "Apache Airflow", "Tableau", "Power BI",
    "Looker", "dbt", "Snowflake", "BigQuery", "Redshift", "ETL",
    "Data Modeling", "Business Intelligence", "Apache Beam", "Flink",
    "Presto", "Trino", "Databricks", "Dataflow",
  ],
  Mobile: [
    "React Native", "Flutter", "Swift", "Kotlin", "Xamarin", "Ionic",
    "Expo", "Android SDK", "iOS SDK", "SwiftUI", "Jetpack Compose",
    "Firebase", "Realm", "Core Data",
  ],
  "Other Tools": [
    "Git", "GitHub", "GitLab", "Bitbucket", "Jira", "Confluence", "Figma",
    "Adobe XD", "REST API", "WebSocket", "OAuth", "JWT",
    "Microservices", "Serverless", "CI/CD", "Agile", "Scrum", "Kanban",
    "Terraform", "Ansible", "Puppet",
  ],
}

// ─── Keywords by Industry ───────────────────────────────────────────────────

export const KEYWORDS_BY_INDUSTRY: Record<string, string[]> = {
  "Software Engineering": [
    "full stack", "backend", "frontend", "API", "microservices", "CI/CD",
    "code review", "agile", "scrum", "version control", "REST", "GraphQL",
    "database", "cloud", "deployment", "scalability", "performance optimization",
    "system design", "object-oriented", "design patterns", "test-driven development",
    "data structures", "algorithms", "software architecture", "DevOps",
  ],
  "Data Science": [
    "machine learning", "deep learning", "statistical analysis", "data visualization",
    "Python", "R", "SQL", "TensorFlow", "PyTorch", "pandas", "data mining",
    "predictive modeling", "NLP", "computer vision", "A/B testing", "regression",
    "classification", "clustering", "neural networks", "big data", "ETL",
    "feature engineering", "data pipeline", "model deployment", "experimentation",
  ],
  "AI/ML Engineering": [
    "artificial intelligence", "machine learning", "deep learning", "NLP",
    "computer vision", "reinforcement learning", "transformers", "LLM",
    "fine-tuning", "RAG", "vector database", "MLOps", "model serving",
    "TensorFlow", "PyTorch", "Hugging Face", "CUDA", "distributed training",
    "prompt engineering", "embedding", "attention mechanism", "GAN", "diffusion models",
  ],
  "Cloud/DevOps": [
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Ansible",
    "CI/CD", "Jenkins", "GitHub Actions", "monitoring", "logging", "alerting",
    "infrastructure as code", "serverless", "containers", "load balancing",
    "auto-scaling", "security", "compliance", "SRE", "incident response",
  ],
  "Frontend Development": [
    "React", "Vue", "Angular", "TypeScript", "JavaScript", "HTML", "CSS",
    "responsive design", "accessibility", "performance optimization", "SEO",
    "state management", "component library", "testing", "cross-browser",
    "progressive web app", "single page application", "design system",
  ],
  "Backend Development": [
    "REST API", "GraphQL", "microservices", "database design", "SQL", "NoSQL",
    "authentication", "authorization", "caching", "message queues", "load balancing",
    "API gateway", "rate limiting", "logging", "monitoring", "security",
    "data modeling", "transaction management", "webhooks", "gRPC",
  ],
  "Product Management": [
    "product strategy", "roadmap", "user research", "A/B testing", "metrics",
    "KPI", "OKR", "agile", "scrum", "stakeholder management", "prioritization",
    "MVP", "user story", "backlog", "go-to-market", "competitive analysis",
    "customer discovery", "data-driven", "growth", "retention",
  ],
  "Cybersecurity": [
    "penetration testing", "vulnerability assessment", "SIEM", "firewall",
    "intrusion detection", "encryption", "authentication", "compliance",
    "NIST", "ISO 27001", "SOC 2", "incident response", "threat modeling",
    "security audit", "zero trust", "DLP", "endpoint security",
  ],
}

// ─── Format Checklist Items ─────────────────────────────────────────────────

export const formatChecklist = [
  "Contact information at the top",
  "Professional summary or objective",
  "Reverse-chronological experience",
  "Consistent date formatting",
  "Quantifiable achievements",
  "Relevant skills section",
  "Education section",
  "Clean, readable formatting",
  "Appropriate length (1-2 pages)",
  "No spelling or grammar errors",
  "ATS-friendly format (no tables, columns, images)",
  "PDF or DOCX file format",
  "Consistent bullet point style",
  "Standard section headings",
]

// ─── Keyword Analysis Functions ─────────────────────────────────────────────

export function analyzeKeywordDensity(
  resumeText: string,
  keywords: string[]
): KeywordDensity[] {
  const lowerText = resumeText.toLowerCase()
  const wordCount = resumeText.split(/\s+/).length

  return keywords.map((keyword) => {
    const lowerKeyword = keyword.toLowerCase()
    const regex = new RegExp(lowerKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")
    const matches = lowerText.match(regex) ?? []
    const count = matches.length
    const density = wordCount > 0 ? (count / wordCount) * 100 : 0

    let importance: "high" | "medium" | "low" = "low"
    if (keyword.length > 6 || isHighPriorityKeyword(keyword)) {
      importance = "high"
    } else if (keyword.length > 4) {
      importance = "medium"
    }

    return { keyword, count, importance }
  })
}

function isHighPriorityKeyword(keyword: string): boolean {
  const highPriority = [
    "leadership", "management", "architecture", "scalability", "security",
    "performance", "optimization", "machine learning", "artificial intelligence",
    "cloud", "kubernetes", "docker", "terraform", "microservices",
    "react", "node.js", "python", "java", "typescript",
    "aws", "azure", "gcp", "postgresql", "mongodb", "redis",
  ]
  return highPriority.some((hp) => keyword.toLowerCase().includes(hp))
}

export function findMissingKeywords(
  resumeText: string,
  jobDescription: string
): string[] {
  const resumeKeywords = new Set(
    extractKeywordsFromText(resumeText).map((k) => k.toLowerCase())
  )

  const jobKeywords = extractKeywordsFromText(jobDescription)
  const missing: string[] = []

  for (const keyword of jobKeywords) {
    if (!resumeKeywords.has(keyword.toLowerCase())) {
      const isPartialMatch = [...resumeKeywords].some(
        (rk) => rk.includes(keyword.toLowerCase()) || keyword.toLowerCase().includes(rk)
      )
      if (!isPartialMatch) {
        missing.push(keyword)
      }
    }
  }

  return deduplicateKeywords(missing)
}

export function suggestKeywords(
  resumeText: string,
  industry?: string
): string[] {
  const resumeLower = resumeText.toLowerCase()
  const suggestions: string[] = []

  const industries = industry
    ? [industry]
    : Object.keys(KEYWORDS_BY_INDUSTRY)

  for (const ind of industries) {
    const keywords = KEYWORDS_BY_INDUSTRY[ind] ?? []
    for (const keyword of keywords) {
      if (!resumeLower.includes(keyword.toLowerCase())) {
        suggestions.push(keyword)
      }
    }
  }

  for (const [, skills] of Object.entries(TECHNICAL_SKILLS_DB)) {
    for (const skill of skills) {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i")
      if (!regex.test(resumeText)) {
        suggestions.push(skill)
      }
    }
  }

  return deduplicateKeywords(suggestions).slice(0, 30)
}

export function getKeywordScore(resumeText: string, jobDescription: string): number {
  const missing = findMissingKeywords(resumeText, jobDescription)
  const jobKeywords = extractKeywordsFromText(jobDescription)
  const total = jobKeywords.length || 1

  const matched = total - missing.length
  return Math.round((matched / total) * 100)
}

export function getIndustryKeywords(industry: string): string[] {
  const normalizedIndustry = industry.toLowerCase()
  const matched = Object.entries(KEYWORDS_BY_INDUSTRY).find(([key]) =>
    key.toLowerCase().includes(normalizedIndustry) || normalizedIndustry.includes(key.toLowerCase())
  )
  return matched?.[1] ?? []
}

export function getTopKeywords(
  resumeText: string,
  count: number = 20
): Array<{ keyword: string; count: number }> {
  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "as", "is", "was", "are", "were", "been",
    "be", "have", "has", "had", "do", "does", "did", "will", "would",
    "could", "should", "may", "might", "shall", "can", "this", "that",
    "these", "those", "i", "me", "my", "we", "our", "you", "your", "he",
    "she", "it", "they", "them", "their", "what", "which", "who", "whom",
    "not", "no", "nor", "if", "then", "else", "when", "where", "how",
    "all", "each", "every", "both", "few", "more", "most", "other", "some",
    "such", "than", "too", "very", "just", "about", "also", "after", "before",
    "between", "into", "through", "during", "above", "below", "under", "over",
  ])

  const words = resumeText
    .toLowerCase()
    .replace(/[^a-z0-9\s+#]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w))

  const freq: Record<string, number> = {}
  for (const word of words) {
    freq[word] = (freq[word] ?? 0) + 1
  }

  for (const [key] of Object.entries(TECHNICAL_SKILLS_DB).flatMap(([, skills]) => skills)) {
    const regex = new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi")
    const matches = resumeText.match(regex)
    if (matches && matches.length > 1) {
      freq[key.toLowerCase()] = (freq[key.toLowerCase()] ?? 0) + matches.length
    }
  }

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([keyword, count]) => ({ keyword, count }))
}

// ─── Internal Helpers ───────────────────────────────────────────────────────

function extractKeywordsFromText(text: string): string[] {
  const stopWords = new Set([
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "as", "is", "was", "are", "were", "been",
    "be", "have", "has", "had", "do", "does", "did", "will", "would",
    "could", "should", "may", "might", "shall", "can", "this", "that",
    "these", "those", "i", "me", "my", "we", "our", "you", "your", "he",
    "she", "it", "they", "them", "their", "what", "which", "who", "whom",
  ])

  const technicalTerms: string[] = []
  for (const skills of Object.values(TECHNICAL_SKILLS_DB)) {
    for (const skill of skills) {
      if (text.toLowerCase().includes(skill.toLowerCase())) {
        technicalTerms.push(skill)
      }
    }
  }

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s+#]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w))

  const uniqueWords = [...new Set(words)]

  return deduplicateKeywords([...technicalTerms, ...uniqueWords])
}

function deduplicateKeywords(keywords: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const keyword of keywords) {
    const lower = keyword.toLowerCase().trim()
    if (lower && !seen.has(lower)) {
      const isSubset = result.some(
        (existing) =>
          (existing.toLowerCase().includes(lower) && existing.toLowerCase() !== lower) ||
          (lower.includes(existing.toLowerCase()) && lower !== existing.toLowerCase())
      )
      if (!isSubset) {
        seen.add(lower)
        result.push(keyword)
      }
    }
  }

  return result
}
