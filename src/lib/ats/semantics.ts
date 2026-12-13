// ─── Normalization ──────────────────────────────────────────────────────────

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "but", "of", "to", "for", "with", "in", "on",
  "at", "by", "from", "as", "is", "was", "are", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could", "should",
  "can", "may", "might", "shall", "must", "this", "that", "these", "those",
  "using", "used", "use", "via", "including", "includes", "including",
  "related", "like", "such", "across", "within", "through", "under", "over",
])

export function normalizeText(text: string): string {
  return (text || "")
    .toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"')
    .replace(/[\u2013\u2014\u2015]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
}

export function normalizeKeyword(keyword: string): string {
  return keyword
    .toLowerCase()
    .trim()
    .replace(/[._\-+]+/g, (m) => (m.includes("+") ? "+" : ""))
    .replace(/\s+/g, " ")
    .replace(/[^a-z0-9+# ]/g, "")
    .trim()
}

export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function boundaryRegexFor(norm: string): RegExp {
  const body = norm.split(/\s+/).map(escapeRegExp).join("\\s+")
  const wordChars = norm.replace(/[^a-z0-9]/g, "")
  if (wordChars.length <= 2) {
    return new RegExp(`(^|\\s)${body}(?=[\\s.,;:!?)\\]]|$)`)
  }
  return new RegExp(`(^|[^a-z0-9])${body}(?=$|[^a-z0-9])`)
}

const ALIAS_PATTERNS: Record<string, string[]> = {
  "javascript": ["js"],
  "typescript": ["ts"],
  "react": ["react.js", "reactjs"],
  "node": ["node.js", "nodejs"],
  "c#": ["csharp", ".net"],
  "c++": ["cpp"],
  "postgresql": ["postgres"],
  "kubernetes": ["k8s"],
  "machine learning": ["ml"],
  "artificial intelligence": ["ai"],
  "amazon web services": ["aws"],
  "microsoft azure": ["azure"],
  "google cloud platform": ["gcp", "google cloud"],
  "continuous integration": ["ci"],
  "continuous delivery": ["cd"],
  "continuous integration continuous delivery": ["ci/cd"],
  "ci/cd": ["ci", "cd", "continuous integration", "continuous delivery"],
  "agile": ["scrum"],
  "e-commerce": ["ecommerce", "ecommerce"],
  "a/b testing": ["ab testing", "a/b tests", "split testing", "experimentation"],
  "software development life cycle": ["sdlc"],
  "api": ["application programming interface"],
  "ui": ["user interface"],
  "ux": ["user experience"],
  "html": ["html5"],
  "css": ["css3"],
  "sql": ["tsql", "t-sql", "sql server"],
  "object-oriented programming": ["oop"],
  "business intelligence": ["bi"],
  "customer relationship management": ["crm"],
  "enterprise resource planning": ["erp"],
  "key performance indicator": ["kpi"],
  "asynchronous javascript and xml": ["ajax"],
  "cross-platform": ["cross platform"],
  "front-end": ["front end", "frontend"],
  "back-end": ["back end", "backend"],
  "full-stack": ["full stack", "fullstack"],
  "user interface design": ["ui design"],
  "user experience design": ["ux design"],
  "responsive design": ["responsive web design"],
  "single-page application": ["spa", "single page application"],
  "micro-frontend": ["microfrontend"],
  "data warehouse": ["data warehousing", "dwh"],
  "extract transform load": ["etl"],
  "deployment": ["deployments", "deploying"],
  "unit testing": ["unit test", "unit tests"],
  "integration testing": ["integration test", "integration tests"],
  "end-to-end testing": ["e2e testing", "e2e"],
  "test-driven development": ["tdd"],
  "behavior-driven development": ["bdd"],
  "deep learning": ["neural networks"],
  "generative ai": ["genai", "gen ai"],
  "large language model": ["llm", "large language models"],
  "natural language processing": ["nlp"],
  "computer vision": ["cv"],
  "api gateway": ["api management"],
  "distributed systems": ["distributed system"],
  "web scraping": ["scraping"],
  "data visualization": ["data visualisation", "visualization"],
  "user acceptance testing": ["uat"],
  "next": ["next.js", "nextjs"],
  "vue": ["vue.js", "vuejs"],
  "nuxt": ["nuxt.js", "nuxtjs"],
  "express": ["express.js"],
  "nest": ["nestjs", "nest.js"],
  "golang": ["go"],
  "mongodb": ["mongo"],
}

export function getVariants(keyword: string): string[] {
  const norm = normalizeKeyword(keyword)
  if (!norm) return []
  const variants = new Set<string>([norm])
  const aliasList = ALIAS_PATTERNS[norm]
  if (aliasList) for (const a of aliasList) variants.add(normalizeKeyword(a))
  for (const [canon, aliases] of Object.entries(ALIAS_PATTERNS)) {
    if (aliases.some((a) => normalizeKeyword(a) === norm)) variants.add(canon)
  }
  return [...variants].filter(Boolean)
}

export function hasSemanticMatch(keyword: string, text: string): { matched: boolean; variant: string } {
  const lower = text.toLowerCase()
  const variants = getVariants(keyword)
  for (const variant of variants) {
    if (!variant) continue
    const re = boundaryRegexFor(variant)
    if (re.test(lower)) return { matched: true, variant }
  }
  return { matched: false, variant: "" }
}

export function significantWords(phrase: string): string[] {
  return normalizeKeyword(phrase)
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
}

export function tokenOverlap(a: string, b: string): number {
  const wa = new Set(significantWords(a))
  const wb = new Set(significantWords(b))
  if (wa.size === 0 || wb.size === 0) return 0
  let common = 0
  for (const w of wa) if (wb.has(w)) common++
  return common / Math.min(wa.size, wb.size)
}

export function semanticSimilarity(a: string, b: string): number {
  if (!a || !b) return 0
  const normA = normalizeKeyword(a)
  const normB = normalizeKeyword(b)
  if (normA === normB) return 1
  if (hasSemanticMatch(normA, normB).matched || hasSemanticMatch(normB, normA).matched) return 0.9
  return tokenOverlap(normA, normB)
}

export function findBestSemanticMatch(
  keyword: string,
  candidates: string[]
): { candidate: string; score: number } | null {
  let best: { candidate: string; score: number } | null = null
  for (const candidate of candidates) {
    const score = semanticSimilarity(keyword, candidate)
    if (score >= 0.5 && (!best || score > best.score)) best = { candidate, score }
  }
  return best
}
