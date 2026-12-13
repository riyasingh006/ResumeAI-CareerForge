import { createHash } from "crypto"

const BOT_PATTERN =
  /bot|crawler|spider|crawl|preview|headless|curl|wget|python-requests|python-urllib|aiohttp|httpx|okhttp|go-http-client|java\/|libwww|httpclient|facebookexternalhit|slackbot|discordbot|telegrambot|whatsapp|skypeuripreview|googlebot|bingbot|duckduckbot|yandex|baidu|sogou|semrush|ahrefs|mj12|dotbot|vercel|monitoring|uptime|pingdom|gtmetrix|lighthouse|pagespeed|gtm|prefetch|prerender/i

/**
 * Detects known bots/crawlers and automated health checks so their requests
 * never inflate view counts. Missing or implausibly short user agents are also
 * treated as non-human traffic.
 */
export function isLikelyBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true
  const ua = userAgent.trim()
  if (ua.length < 10) return true
  return BOT_PATTERN.test(ua)
}

/**
 * Extracts the originating client IP from proxy headers. Falls back to a
 * stable placeholder rather than throwing.
 */
export function extractClientIp(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for")
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim()
    if (first) return first
  }
  return headers.get("x-real-ip")?.trim() || headers.get("cf-connecting-ip")?.trim() || "unknown"
}

/** UTC calendar day key (YYYY-MM-DD) used for daily view deduplication. */
export function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/**
 * Privacy-conscious visitor identifier. Raw IPs and user agents are never
 * stored; only a salted SHA-256 digest scoped to a single day.
 */
export function buildVisitorFingerprint(ip: string, userAgent: string, day: string): string {
  return createHash("sha256").update(`resumeai|${ip}|${userAgent}|${day}`).digest("hex")
}
