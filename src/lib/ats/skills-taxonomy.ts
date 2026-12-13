import { tokenize, toWordsLower, countOccurrences } from "./helpers"

interface TaxonomyEntry {
  aliases: string[]
  category: string
  importance: "high" | "medium" | "low"
}

const TAXONOMY: TaxonomyEntry[] = [
  { aliases: ["javascript", "js", "ecmascript", "es6"], category: "Programming Languages", importance: "high" },
  { aliases: ["typescript", "ts"], category: "Programming Languages", importance: "high" },
  { aliases: ["python"], category: "Programming Languages", importance: "high" },
  { aliases: ["java"], category: "Programming Languages", importance: "high" },
  { aliases: ["c#", "csharp", ".net", "dotnet", "asp.net"], category: "Programming Languages", importance: "medium" },
  { aliases: ["c++", "cpp"], category: "Programming Languages", importance: "medium" },
  { aliases: ["c"], category: "Programming Languages", importance: "low" },
  { aliases: ["golang", "go"], category: "Programming Languages", importance: "medium" },
  { aliases: ["rust"], category: "Programming Languages", importance: "medium" },
  { aliases: ["ruby"], category: "Programming Languages", importance: "medium" },
  { aliases: ["php"], category: "Programming Languages", importance: "medium" },
  { aliases: ["kotlin"], category: "Programming Languages", importance: "medium" },
  { aliases: ["swift"], category: "Programming Languages", importance: "medium" },
  { aliases: ["dart"], category: "Programming Languages", importance: "medium" },
  { aliases: ["scala"], category: "Programming Languages", importance: "low" },
  { aliases: ["perl"], category: "Programming Languages", importance: "low" },
  { aliases: ["haskell"], category: "Programming Languages", importance: "low" },
  { aliases: ["r"], category: "Programming Languages", importance: "medium" },
  { aliases: ["matlab"], category: "Programming Languages", importance: "low" },
  { aliases: ["sql", "pl/sql", "tsql", "t-sql"], category: "Programming Languages", importance: "high" },
  { aliases: ["bash", "shell", "powershell", "zsh"], category: "Programming Languages", importance: "medium" },
  { aliases: ["html5", "html", "css3", "css", "scss", "sass", "less"], category: "Web Technologies", importance: "high" },
  { aliases: ["react", "react.js", "reactjs", "react native", "redux", "next.js", "nextjs", "gatsby", "remix", "preact", "vue", "vue.js", "vuejs", "nuxt", "angular", "svelte", "solidjs"], category: "Frontend Frameworks", importance: "high" },
  { aliases: ["node.js", "nodejs", "node", "express", "express.js", "fastify", "nest", "nestjs", "hapi", "koa"], category: "Backend Frameworks", importance: "high" },
  { aliases: ["django", "flask", "fastapi", "pydantic", "tornado", "pyramid", "bottle"], category: "Backend Frameworks", importance: "medium" },
  { aliases: ["spring", "spring boot", "spring mvc", "spring security", "hibernate", "jpa", "mybatis", "struts"], category: "Backend Frameworks", importance: "medium" },
  { aliases: ["laravel", "symfony", "codeigniter", "yii"], category: "Backend Frameworks", importance: "low" },
  { aliases: ["ruby on rails", "rails", "sinatra"], category: "Backend Frameworks", importance: "medium" },
  { aliases: ["asp.net", "asp.net core", "blazor", "entity framework"], category: "Backend Frameworks", importance: "medium" },
  { aliases: ["graphql", "apollo", "relay", "prisma", "typeorm", "sequelize", "knex", "drizzle"], category: "Backend Frameworks", importance: "medium" },
  { aliases: ["mysql", "postgresql", "postgres", "sqlite", "mariadb", "cockroachdb"], category: "Databases", importance: "high" },
  { aliases: ["mongodb", "mongo", "dynamodb", "cassandra", "redis", "valkey", "firebase", "firestore", "realm", "neo4j", "couchdb", "elasticsearch", "opensearch", "meilisearch", "influxdb", "clickhouse"], category: "Databases", importance: "medium" },
  { aliases: ["aws", "amazon web services", "ec2", "s3", "lambda", "rds", "dynamo db", "cloudfront", "route53", "vpc", "eks", "ecs", "fargate", "api gateway", "sqs", "sns", "kinesis"], category: "Cloud Platforms", importance: "high" },
  { aliases: ["azure", "microsoft azure", "azure functions", "azure devops", "aks", "app service", "cosmos db", "blob storage"], category: "Cloud Platforms", importance: "high" },
  { aliases: ["gcp", "google cloud", "google cloud platform", "gke", "bigquery", "pub/sub", "cloud run", "cloud functions", "cloud storage"], category: "Cloud Platforms", importance: "high" },
  { aliases: ["heroku", "vercel", "netlify", "cloudflare", "digitalocean", "render", "firebase hosting", "supabase"], category: "Cloud Platforms", importance: "medium" },
  { aliases: ["docker", "kubernetes", "k8s", "helm", "containerd", "podman", "rancher", "minikube"], category: "DevOps & Infrastructure", importance: "high" },
  { aliases: ["jenkins", "github actions", "gitlab ci", "circleci", "travis ci", "azure pipelines", "bitbucket pipelines", "buildkite", "teamcity"], category: "DevOps & Infrastructure", importance: "medium" },
  { aliases: ["terraform", "ansible", "puppet", "chef", "cloudformation", "pulumi", "vagrant"], category: "DevOps & Infrastructure", importance: "medium" },
  { aliases: ["nginx", "apache", "istio", "envoy", "consul", "vault", "grafana", "prometheus", "datadog", "sentry", "new relic", "elk stack", "loki", "jaeger", "zipkin", "fluentd", "kafka", "rabbitmq", "nats", "pulsar", "kinesis", "cassandra"], category: "DevOps & Infrastructure", importance: "medium" },
  { aliases: ["linux", "unix", "ubuntu", "debian", "centos", "alpine", "macos", "windows server"], category: "Operating Systems", importance: "medium" },
  { aliases: ["git", "github", "gitlab", "bitbucket", "svn", "mercurial"], category: "Version Control", importance: "high" },
  { aliases: ["pandas", "numpy", "scikit-learn", "scikit", "sklearn", "scipy", "tensorflow", "keras", "pytorch", "jax", "onnx", "huggingface", "transformers", "langchain", "langgraph", "llamaindex", "openai", "rag", "retrieval augmented generation", "mlops", "data pipelines", "etl", "feature engineering", "nlp", "computer vision", "machine learning", "deep learning", "neural network", "fine-tuning", "embeddings", "vector database", "semantic search", "reinforcement learning", "statistics"], category: "AI / Machine Learning", importance: "high" },
  { aliases: ["pytorch lightning", "xgboost", "lightgbm", "catboost", "spark", "pyspark", "hadoop", "hive", "kafka", "airflow", "dbt", "snowflake", "dask", "redshift", "presto", "trino", "tableau", "power bi", "looker", "matplotlib", "seaborn", "plotly"], category: "Data Science & Engineering", importance: "medium" },
  { aliases: ["rest", "restful", "rest api", "graphql", "grpc", "websocket", "microservices", "event-driven", "serverless", "soap", "webhooks", "oauth", "jwt", "api design", "api gateway"], category: "Architecture & APIs", importance: "medium" },
  { aliases: ["jest", "mocha", "chai", "vitest", "cypress", "playwright", "puppeteer", "selenium", "junit", "pytest", "ginkgo", "testng", "testcontainers", "mockito", "k6", "jmeter", "postman", "swagger", "openapi", "test-driven development", "tdd", "unit testing", "integration testing", "end-to-end testing"], category: "Testing & QA", importance: "medium" },
  { aliases: ["vite", "webpack", "babel", "esbuild", "rollup", "parcel", "gulp", "grunt", "npm", "yarn", "pnpm", "bun", "nx", "turbo"], category: "Build Tools", importance: "low" },
  { aliases: ["tailwind", "tailwind css", "bootstrap", "material-ui", "mui", "chakra-ui", "ant design", "antd", "shadcn", "radix", "styled-components", "emotion", "storybook", "framer motion", "three.js", "d3.js", "chart.js"], category: "Frontend Frameworks", importance: "medium" },
  { aliases: ["jira", "confluence", "slack", "notion", "trello", "asana", "linear", "clickup", "figma", "sketch", "zeplin", "miro", "github issues"], category: "Tools & Collaboration", importance: "low" },
  { aliases: ["agile", "scrum", "kanban", "sprint", "xp", "lean"], category: "Methodologies", importance: "medium" },
  { aliases: ["communication", "teamwork", "collaboration", "leadership", "problem-solving", "problem solving", "critical thinking", "time management", "adaptability", "creativity", "attention to detail", "ownership", "initiative", "decision-making", "mentorship", "presentation", "negotiation", "conflict resolution", "emotional intelligence"], category: "Soft Skills", importance: "medium" },
  { aliases: ["ios", "android", "flutter", "react native", "swiftui", "uikit", "jetpack compose", "xamarin", "unity", "unreal"], category: "Mobile Development", importance: "medium" },
  { aliases: ["linux", "tcp/ip", "http", "https", "dns", "load balancing", "caching", "cdn", "web sockets", "ssl/tls", "kerberos"], category: "Networking & Protocols", importance: "medium" },
  { aliases: ["agile", "ci/cd", "continuous integration", "continuous delivery", "continuous deployment", "monitoring", "observability", "logging", "alerting", "incident response", "sla", "sre", "site reliability"], category: "DevOps & Infrastructure", importance: "medium" },
]

const DOMAIN_KEYWORDS: Record<string, string[]> = {
  "Artificial Intelligence": ["machine learning", "deep learning", "neural", "nlp", "llm", "generative ai", "computer vision", "tensorflow", "pytorch", "openai", "rag", "embeddings", "transformer", "gpt", "fine-tuning"],
  "Data Science": ["pandas", "numpy", "statistics", "data analysis", "visualization", "tableau", "power bi", "sql", "a/b testing", "experimentation"],
  "Data Engineering": ["etl", "spark", "hadoop", "airflow", "snowflake", "data pipelines", "warehouse", "kafka", "dbt"],
  "DevOps / Cloud": ["docker", "kubernetes", "aws", "azure", "gcp", "terraform", "ci/cd", "jenkins", "prometheus", "grafana", "linux"],
  "Backend Development": ["node.js", "express", "spring", "django", "flask", "rest", "graphql", "microservices", "postgresql", "redis", "kafka", "distributed systems"],
  "Frontend Development": ["react", "angular", "vue", "typescript", "javascript", "css", "html", "tailwind", "webpack", "accessibility"],
  "Full-Stack Development": ["react", "node.js", "rest", "sql", "mongodb", "express", "next.js", "typescript"],
  "Mobile Development": ["ios", "android", "flutter", "react native", "swift", "kotlin"],
  "Quality Assurance": ["selenium", "cypress", "jest", "playwright", "test automation", "manual testing", "bug tracking", "jira"],
  "Cybersecurity": ["security", "penetration testing", "vulnerability", "encryption", "owasp", "auth", "compliance", "zero trust"],
  "Product Management": ["roadmap", "stakeholder", "product strategy", "user research", "analytics", "a/b testing", "okr", "backlog"],
  "UX / UI Design": ["figma", "sketch", "wireframe", "prototype", "usability", "user research", "design system", "accessibility"],
}

const INDUSTRY_SKILLS: Record<string, string[]> = {
  "Software Engineering": ["data structures", "algorithms", "system design", "distributed systems", "concurrency", "unit testing", "code review", "ci/cd", "design patterns", "sql"],
  "Artificial Intelligence": ["machine learning", "deep learning", "nlp", "computer vision", "llm", "fine-tuning", "embeddings", "model evaluation", "data pipelines", "mlops"],
  "Data Science": ["python", "sql", "statistics", "machine learning", "data visualization", "a/b testing", "experimentation", "hypothesis testing", "pandas", "feature engineering"],
  "Data Engineering": ["etl", "data pipelines", "data modeling", "distributed computing", "streaming", "data warehousing", "orchestration", "airflow"],
  "DevOps / Cloud": ["docker", "kubernetes", "terraform", "ci/cd", "cloud networking", "monitoring", "logging", "security", "linux"],
  "Backend Development": ["rest apis", "databases", "caching", "message queues", "microservices", "distributed systems", "authentication", "system design", "scalability", "performance optimization"],
  "Frontend Development": ["responsive design", "accessibility", "performance optimization", "state management", "rest apis", "testing", "typescript", "css"],
  "Full-Stack Development": ["rest apis", "database design", "authentication", "deployment", "responsive design", "state management", "testing", "ci/cd"],
  "Mobile Development": ["mobile ui", "offline storage", "push notifications", "api integration", "app store", "performance", "unit testing"],
  "Cybersecurity": ["network security", "encryption", "penetration testing", "vulnerability assessment", "incident response", "compliance", "secure coding"],
  "Product Management": ["product strategy", "roadmap", "user research", "stakeholder management", "metrics", "a/b testing", "prioritization"],
}

const KNOWN_SKILL_EXACT = new Set<string>()
for (const entry of TAXONOMY) for (const a of entry.aliases) KNOWN_SKILL_EXACT.add(a)

function normalizeAlias(alias: string): string {
  return alias.toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim()
}

function normalizeSkillName(alias: string): string {
  return alias
    .split(/\s+/)
    .map((w) => (w === "and" || w === "or" ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ")
    .replace(/[^a-zA-Z0-9+#. ]/g, "")
    .trim()
}

export interface SkillTaxonomyResult {
  detected: { name: string; category: string; count: number }[]
  grouped: Record<string, string[]>
  categories: string[]
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

interface AliasSpec {
  norm: string
  entry: { aliases: string[]; category: string; importance: string }
  re: RegExp
}

function buildAliasRegex(norm: string): RegExp {
  const body = norm.split(/\s+/).map(escapeRegExp).join("\\s+")
  const wordChars = norm.replace(/[^a-z0-9]/g, "")
  if (wordChars.length <= 2) return new RegExp(`(^|\\s)${body}(?=[\\s.,;:!?)\\]]|$)`, "gi")
  return new RegExp(`(^|[^a-z0-9])${body}(?=$|[^a-z0-9])`, "gi")
}

const ALIAS_SPECS: AliasSpec[] = []
{
  const seen = new Set<string>()
  for (const entry of TAXONOMY) {
    for (const a of entry.aliases) {
      const norm = normalizeAlias(a)
      if (norm.length < 2) continue
      if (seen.has(norm)) continue
      seen.add(norm)
      ALIAS_SPECS.push({ norm, entry, re: buildAliasRegex(norm) })
    }
  }
  ALIAS_SPECS.sort((a, b) => b.norm.length - a.norm.length)
}

export function findSkills(text: string): { name: string; category: string; count: number }[] {
  const lower = text.toLowerCase()
  const covered: { start: number; end: number }[] = []
  const byName = new Map<string, { name: string; category: string; count: number }>()
  for (const spec of ALIAS_SPECS) {
    spec.re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = spec.re.exec(lower)) !== null) {
      const start = m.index + m[1].length
      const end = spec.re.lastIndex
      if (covered.some((c) => start < c.end && end > c.start)) continue
      covered.push({ start, end })
      const name = normalizeSkillName(spec.norm)
      const existing = byName.get(name)
      if (existing) existing.count++
      else byName.set(name, { name, category: spec.entry.category, count: 1 })
    }
  }
  return [...byName.values()].sort((a, b) => b.count - a.count)
}

export function detectSkills(text: string): SkillTaxonomyResult {
  const detected = findSkills(text)
  const grouped: Record<string, string[]> = {}
  const categories: string[] = []
  for (const d of detected) {
    if (!grouped[d.category]) {
      grouped[d.category] = []
      categories.push(d.category)
    }
    grouped[d.category].push(d.name)
  }
  return { detected, grouped, categories }
}

export function detectDomain(text: string, skills: string[]): string {
  const lower = text.toLowerCase()
  const scores: Record<string, number> = {}
  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    let score = 0
    for (const kw of keywords) {
      if (lower.includes(kw)) score += 2
    }
    for (const skill of skills) {
      if (lower.includes(skill.toLowerCase())) score += 1
    }
    scores[domain] = score
  }
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]
  return best && best[1] > 0 ? best[0] : "Software Engineering"
}

export function getMissingIndustrySkills(domain: string, detected: string[]): string[] {
  const baseline = INDUSTRY_SKILLS[domain] ?? INDUSTRY_SKILLS["Software Engineering"]
  const lower = new Set(detected.map((d) => d.toLowerCase()))
  return baseline.filter((s) => !lower.has(s.toLowerCase()))
}

export function isKnownSkill(term: string): boolean {
  return KNOWN_SKILL_EXACT.has(normalizeAlias(term))
}

export function extractSkillsFromText(text: string): string[] {
  return findSkills(text).map((s) => s.name)
}

export function skillsByCategory(): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const entry of TAXONOMY) {
    if (!out[entry.category]) out[entry.category] = []
    out[entry.category].push(normalizeSkillName(entry.aliases[0]))
  }
  return out
}

export function getTaxonomyAliases(name: string): string[] {
  const norm = normalizeAlias(name)
  for (const entry of TAXONOMY) {
    if (entry.aliases.some((a) => normalizeAlias(a) === norm)) return entry.aliases
  }
  return [name]
}
