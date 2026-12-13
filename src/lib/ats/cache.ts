import type { ATSScore, JobMatch } from "@/types"
import { hashCode } from "./helpers"
import { MAX_CACHE_ENTRIES, CACHE_TTL_MS } from "./config"

interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const scoreCache = new Map<string, CacheEntry<ATSScore>>()
const matchCache = new Map<string, CacheEntry<JobMatch>>()

function cleanup<T>(cache: Map<string, CacheEntry<T>>): void {
  const now = Date.now()
  for (const [key, entry] of cache) {
    if (entry.expiresAt < now) cache.delete(key)
  }
  while (cache.size > MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value
    if (oldest === undefined) break
    cache.delete(oldest)
  }
}

export function getCachedScore(key: string): ATSScore | null {
  const entry = scoreCache.get(key)
  if (!entry) return null
  if (entry.expiresAt < Date.now()) {
    scoreCache.delete(key)
    return null
  }
  return entry.value
}

export function setCachedScore(key: string, value: ATSScore): void {
  cleanup(scoreCache)
  scoreCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS })
}

export function getCachedMatch(key: string): JobMatch | null {
  const entry = matchCache.get(key)
  if (!entry) return null
  if (entry.expiresAt < Date.now()) {
    matchCache.delete(key)
    return null
  }
  return entry.value
}

export function setCachedMatch(key: string, value: JobMatch): void {
  cleanup(matchCache)
  matchCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS })
}

export function makeScoreCacheKey(resume: unknown, jobDescription?: string, version = 0): string {
  const raw = resume && typeof resume === "object" && "rawText" in resume ? (resume as { rawText?: string }).rawText ?? "" : String(resume)
  return hashCode(`${version}|${raw}|${jobDescription ?? ""}`)
}
