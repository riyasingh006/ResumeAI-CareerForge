import type { ResumeData } from "@/types"
import { clamp, getSentences, getBullets, wordCount, unique } from "../helpers"
import { FILLER_WORDS, BUZZWORDS, PASSIVE_MARKERS, WEAK_PHRASES } from "../lexicon"
import type { CategoryInput, GrammarReport, GrammarIssue } from "../types"

export function analyzeGrammar(resume: ResumeData, rawText: string): GrammarReport {
  const issues: GrammarIssue[] = []
  const sentences = getSentences(rawText)
  const bullets = getBullets(rawText)

  let passiveVoiceCount = 0
  let longSentenceCount = 0
  let repetitionCount = 0
  const spellingIssues: string[] = []
  const seenStarters = new Map<string, number>()

  for (const s of sentences) {
    const lower = s.toLowerCase()
    if (PASSIVE_MARKERS.some((m) => lower.includes(m))) passiveVoiceCount++
    if (s.length > 160) longSentenceCount++

    const firstWord = lower.replace(/[^a-z0-9+#]/g, "").split(/\s+/)[0]
    if (firstWord && firstWord.length > 1) {
      seenStarters.set(firstWord, (seenStarters.get(firstWord) ?? 0) + 1)
    }
  }

  for (const [word, count] of seenStarters) {
    if (count >= 3 && word.length > 2) {
      repetitionCount++
      issues.push({
        type: "repetition",
        severity: count >= 5 ? "high" : "medium",
        original: word,
        explanation: `The word "${word}" starts ${count} sentences. Vary your sentence openers to keep the resume engaging.`,
      })
    }
  }

  const repeatedBulletStarts = new Map<string, number>()
  for (const b of bullets) {
    const firstWord = b.text.toLowerCase().replace(/[^a-z0-9+#]/g, "").split(/\s+/)[0]
    if (firstWord && firstWord.length > 2) {
      repeatedBulletStarts.set(firstWord, (repeatedBulletStarts.get(firstWord) ?? 0) + 1)
    }
  }
  for (const [word, count] of repeatedBulletStarts) {
    if (count >= 3) {
      repetitionCount++
      issues.push({
        type: "repetition",
        severity: count >= 4 ? "high" : "medium",
        original: word,
        explanation: `Bullet points repeatedly begin with "${word}". Rotate among strong action verbs to highlight different achievements.`,
      })
    }
  }

  for (const b of bullets) {
    const lower = b.text.toLowerCase()
    if (WEAK_PHRASES.some((p) => lower.includes(p))) {
      issues.push({
        type: "weak-verb",
        severity: "medium",
        original: b.text.slice(0, 90),
        explanation: "Weak phrasing such as 'responsible for' or 'worked on' signals responsibilities, not results. Replace with a strong action verb and an outcome.",
      })
    }
  }

  const repeatedWords = new Set<string>()
  const wordFreq = new Map<string, number>()
  for (const b of bullets) {
    const words = b.text.toLowerCase().replace(/[^a-z0-9+#. ]/g, " ").split(/\s+/)
    for (const w of words) {
      if (w.length <= 3) continue
      wordFreq.set(w, (wordFreq.get(w) ?? 0) + 1)
    }
  }
  for (const [w, c] of wordFreq) {
    if (c >= 4) {
      repeatedWords.add(w)
      issues.push({
        type: "repetition",
        severity: "low",
        original: w,
        explanation: `The word "${w}" is used ${c} times in bullet points. Replace some occurrences with synonyms.`,
      })
    }
  }

  const fillerMatches = unique(FILLER_WORDS.filter((f) => new RegExp(`\\b${f}\\b`, "i").test(rawText)))
  if (fillerMatches.length > 0) {
    issues.push({
      type: "clarity",
      severity: "medium",
      original: fillerMatches.slice(0, 5).join(", "),
      explanation: `Avoid filler or vague words like "${fillerMatches.slice(0, 5).join(", ")}". Use precise, concrete language instead.`,
    })
  }

  const buzzwordMatches = unique(BUZZWORDS.filter((b) => new RegExp(`\\b${b.replace(/ /g, "\\s+")}`, "i").test(rawText)))
  if (buzzwordMatches.length > 0) {
    issues.push({
      type: "clarity",
      severity: "low",
      original: buzzwordMatches.slice(0, 5).join(", "),
      explanation: `Generic phrases like "${buzzwordMatches.slice(0, 5).join(", ")}" add no evidence. Replace with specific facts and results.`,
    })
  }

  const doubleSpace = /[a-zA-Z]  +[a-zA-Z]/.test(rawText)
  if (doubleSpace) {
    issues.push({ type: "punctuation", severity: "low", original: rawText.slice(0, 60), explanation: "Multiple spaces detected between words. Use single spaces for consistent formatting." })
  }

  const lowercaseAfterPeriod = /[.][ ]+[a-z]/.test(rawText)
  if (lowercaseAfterPeriod) {
    issues.push({ type: "punctuation", severity: "medium", original: rawText.slice(0, 60), explanation: "Some sentences begin with a lowercase letter after a period. Capitalize the first word of each sentence." })
  }

  const lastBulletPeriod = bullets.filter((b) => b.text.trim().endsWith(".")).length
  if (bullets.length > 0 && lastBulletPeriod > 0 && lastBulletPeriod < bullets.length) {
    issues.push({ type: "style", severity: "low", original: "", explanation: "Inconsistent use of end-of-bullet punctuation. Pick one style and apply it to every bullet." })
  }

  const avgSentenceLength = sentences.length > 0 ? Math.round(wordCount(rawText) / sentences.length) : 0

  return {
    issues: issues.slice(0, 12),
    passiveVoiceCount,
    weakVerbCount: bullets.filter((b) => WEAK_PHRASES.some((p) => b.text.toLowerCase().includes(p))).length,
    longSentenceCount,
    repetitionCount,
    avgSentenceLength,
    spellingIssues,
  }
}

export function scoreGrammar(report: GrammarReport): CategoryInput {
  const { issues, passiveVoiceCount, weakVerbCount, longSentenceCount, avgSentenceLength } = report
  let score = 100

  const weight: Record<string, number> = { high: 12, medium: 7, low: 3 }
  for (const issue of issues) score -= weight[issue.severity] ?? 4
  score -= passiveVoiceCount * 2
  score -= weakVerbCount * 4
  score -= longSentenceCount * 3
  if (avgSentenceLength > 24) score -= Math.min(10, (avgSentenceLength - 24) * 1.5)

  let feedback = ""
  if (score >= 85) feedback = "Clean, professional language with minimal grammar or style issues."
  else if (score >= 60) feedback = "Minor grammar and style issues detected. Tightening sentence variety will improve readability."
  else feedback = "Several grammar, repetition or passive-voice issues found. Revise for clarity and use varied action verbs."

  return {
    key: "grammar",
    name: "Grammar & Language",
    weight: 4,
    score: clamp(score),
    feedback,
    details: { issueCount: issues.length, passiveVoiceCount, weakVerbCount, avgSentenceLength },
  }
}
