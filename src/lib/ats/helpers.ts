export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9+#.]+/g) ?? [])
    .map((w) => w.replace(/[.]+$/, ""))
    .filter((w) => w.length > 1)
}

export function getLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
}

export function getWords(text: string): string[] {
  return tokenize(text)
}

export function getSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1)
}

export function getBullets(text: string): { text: string; marker: string }[] {
  const lines = getLines(text)
  const out: { text: string; marker: string }[] = []
  for (const line of lines) {
    const m = line.match(/^([•▪●◦‣–—-]|\d+[.)]|[a-z][.)])\s+(.*)$/i)
    if (m) out.push({ text: m[2], marker: m[1] })
  }
  return out
}

export function wordCount(text: string): number {
  return tokenize(text).length
}

export function unique<T>(arr: T[]): T[] {
  return [...new Set(arr)]
}

export function lowerUnique(text: string): string[] {
  return unique(tokenize(text))
}

export function countOccurrences(text: string, needle: string): number {
  if (!needle) return 0
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const re = new RegExp(`\\b${escaped}\\b`, "gi")
  return (text.match(re) ?? []).length
}

export function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value))
}

export function percentage(value: number): number {
  return Math.round(clamp(value) * 100) / 100
}

export function containsAny(text: string, items: string[]): boolean {
  const lower = text.toLowerCase()
  return items.some((item) => lower.includes(item.toLowerCase()))
}

export function countContains(text: string, items: string[]): number {
  const lower = text.toLowerCase()
  return items.reduce((acc, item) => acc + (lower.includes(item.toLowerCase()) ? 1 : 0), 0)
}

export function hasMetrics(text: string): boolean {
  return /[%$€£]|\d[\d,]*(\.[\d]+)?\s*(x|users|requests|queries|clients|customers|downloads|members|students|ms|s|hours|days|weeks|TB|GB|MB|%|revenue|transactions|records|events|messages)?/i.test(text)
}

export function countMetrics(text: string): number {
  const patterns = [
    /\d+\s*%/g,
    /\$[\d,]+/g,
    /\d[\d,]*\s*(users|requests|queries|clients|customers|downloads|members|students|visitors|searches|orders|sales|installations|revenue|transactions|records|events|messages|downloads)/gi,
    /\d[\d,]*\s*(ms|seconds|minutes|hours|days)\s*(faster|reduced|saved|cut|less|lower|improved)?/gi,
    /\d[\d,]*\s*(TB|GB|MB|PB|rows|records|nodes|instances)/gi,
    /\d+x/gi,
    /\b\d[\d,]{2,}\b/g,
  ]
  const seen = new Set<string>()
  let count = 0
  for (const re of patterns) {
    const matches = text.match(re) ?? []
    for (const m of matches) {
      const key = m.toLowerCase().replace(/\s+/g, " ")
      if (!seen.has(key)) {
        seen.add(key)
        count++
      }
    }
  }
  return count
}

export function parseYearRange(input: string): { start?: number; end?: number } {
  const matches = input.match(/(\d{4})/g)
  if (!matches || matches.length === 0) return {}
  const nums = matches.map(Number)
  return { start: nums[0], end: nums[nums.length - 1] }
}

export function estimateYearsExperience(ranges: { start?: number; end?: number }[]): number {
  const intervals: [number, number][] = []
  for (const r of ranges) {
    const start = r.start ?? 0
    const end = r.end ?? 0
    if (end > 0 && start > 0 && end >= start) intervals.push([start, end])
  }
  if (intervals.length === 0) return 0
  intervals.sort((a, b) => a[0] - b[0])
  let total = 0
  let curStart = intervals[0][0]
  let curEnd = intervals[0][1]
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i]
    if (s <= curEnd) {
      curEnd = Math.max(curEnd, e)
    } else {
      total += curEnd - curStart
      curStart = s
      curEnd = e
    }
  }
  total += curEnd - curStart
  return Math.round(total)
}

export function estimatedPages(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 450))
}

export function titleCase(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

export function hashCode(input: string): string {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0
  }
  return `ats_${Math.abs(hash).toString(36)}`
}

export function sortBy<T>(arr: T[], key: (item: T) => number, desc = true): T[] {
  return [...arr].sort((a, b) => (desc ? key(b) - key(a) : key(a) - key(b)))
}

export function stripPunctuation(word: string): string {
  return word.replace(/[^a-zA-Z0-9+#.]/g, "")
}

export function toWordsLower(text: string): string[] {
  return unique(
    text
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/i)
      .filter((w) => w.length > 1)
  )
}

const IRREGULAR_VERBS: Record<string, string> = {
  led: "lead",
  built: "build",
  made: "make",
  wrote: "write",
  ran: "run",
  drove: "drive",
  grew: "grow",
  cut: "cut",
  won: "win",
  taught: "teach",
  spent: "spend",
  held: "hold",
  gave: "give",
  went: "go",
  saw: "see",
  took: "take",
  spoke: "speak",
  got: "get",
  rose: "rise",
  threw: "throw",
  drew: "draw",
  became: "become",
  began: "begin",
  brought: "bring",
  chose: "choose",
  came: "come",
  cost: "cost",
  dealt: "deal",
  did: "do",
  felt: "feel",
  flew: "fly",
  hid: "hide",
  hit: "hit",
  kept: "keep",
  knew: "know",
  laid: "lay",
  left: "leave",
  let: "let",
  lost: "lose",
  met: "meet",
  paid: "pay",
  put: "put",
  rode: "ride",
  set: "set",
  sang: "sing",
  sat: "sit",
  slept: "sleep",
  stood: "stand",
  told: "tell",
  thought: "think",
  wore: "wear",
  worked: "work",
}

export function stemVerb(word: string, verbSet: Set<string>): string | null {
  if (verbSet.has(word)) return word
  const irregular = IRREGULAR_VERBS[word]
  if (irregular && verbSet.has(irregular)) return irregular

  if (word.endsWith("ing")) {
    const c = word.slice(0, -3)
    if (verbSet.has(c)) return c
    if (c.length > 1 && c.endsWith(c[c.length - 1]) && verbSet.has(c.slice(0, -1))) return c.slice(0, -1)
    if (verbSet.has(c + "e")) return c + "e"
  }
  if (word.endsWith("ied")) {
    const c = word.slice(0, -3) + "y"
    if (verbSet.has(c)) return c
  }
  if (word.endsWith("es")) {
    const c = word.slice(0, -2)
    if (verbSet.has(c)) return c
    if (verbSet.has(c + "e")) return c + "e"
  } else if (word.endsWith("s") && !word.endsWith("ss")) {
    const c = word.slice(0, -1)
    if (verbSet.has(c)) return c
    if (verbSet.has(c + "e")) return c + "e"
  }
  if (word.endsWith("ed")) {
    const c = word.slice(0, -2)
    if (verbSet.has(c)) return c
    if (verbSet.has(c + "e")) return c + "e"
    if (c.length > 1 && c.endsWith(c[c.length - 1]) && verbSet.has(c.slice(0, -1))) return c.slice(0, -1)
  }
  return null
}
