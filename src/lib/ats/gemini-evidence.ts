import type { GeminiEvidence } from "@/types"

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models"
const MODEL_FALLBACKS = ["gemini-3.6-flash", "gemini-flash-latest", "gemini-3.5-flash"]

function getModelChain(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim()
  if (!configured) return MODEL_FALLBACKS
  return [configured, ...MODEL_FALLBACKS.filter((model) => model !== configured)]
}

const EVIDENCE_PROMPT = `You are a strict evidence extractor for an ATS resume simulation. Analyze the resume against the job description (if any) and return STRICT JSON only (no markdown) with EXACTLY this schema:
{
  "skill_match": ["skills that appear in BOTH the resume and the job description, verbatim or by clear alias"],
  "semantic_matches": [{"keyword": "a job-description concept", "evidence": "the exact resume phrase that supports it"}],
  "missing_requirements": ["requirements listed in the job description that are clearly absent from the resume"],
  "content_issues": ["objective formatting or content problems you can verify from the resume text itself"]
}
Rules:
- Never invent facts. Every item must be traceable to the provided text.
- Do not output any scores, percentages, or ratings.
- If the job description is empty, "skill_match", "semantic_matches" and "missing_requirements" should be empty arrays.
- Keep each array to at most 8 items.`

interface RawEvidence {
  skill_match?: unknown
  semantic_matches?: unknown
  missing_requirements?: unknown
  content_issues?: unknown
}

function parseEvidence(text: string): GeminiEvidence | null {
  try {
    const cleaned = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .replace(/^```(?:json)?/gm, "")
      .trim()
    const start = cleaned.indexOf("{")
    const end = cleaned.lastIndexOf("}")
    if (start === -1 || end === -1) return null
    const raw = JSON.parse(cleaned.slice(start, end + 1)) as RawEvidence
    return {
      skill_match: Array.isArray(raw.skill_match) ? raw.skill_match.filter((i): i is string => typeof i === "string").slice(0, 8) : [],
      semantic_matches: Array.isArray(raw.semantic_matches)
        ? raw.semantic_matches
            .filter(
              (i): i is { keyword: string; evidence: string } =>
                typeof i === "object" && i !== null && typeof (i as { keyword?: unknown }).keyword === "string" && typeof (i as { evidence?: unknown }).evidence === "string"
            )
            .slice(0, 8)
        : [],
      missing_requirements: Array.isArray(raw.missing_requirements) ? raw.missing_requirements.filter((i): i is string => typeof i === "string").slice(0, 8) : [],
      content_issues: Array.isArray(raw.content_issues) ? raw.content_issues.filter((i): i is string => typeof i === "string").slice(0, 8) : [],
      generatedBy: "Gemini",
    }
  } catch {
    return null
  }
}

/**
 * Optional Gemini enrichment that produces structured evidence only.
 * It NEVER sets or modifies any score. On any failure it returns null
 * so the deterministic engine is always the source of truth.
 */
export async function getGeminiEvidence(resumeText: string, jobDescription?: string): Promise<GeminiEvidence | null> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null

  const contents = [
    {
      role: "user",
      parts: [
        {
          text: `JOB DESCRIPTION:\n${jobDescription?.trim() ? jobDescription.slice(0, 8000) : "(none provided)"}\n\nRESUME:\n${resumeText.slice(0, 12000)}`,
        },
      ],
    },
  ]

  for (const model of getModelChain()) {
    try {
      const response = await fetch(`${GEMINI_API_URL}/${model}:generateContent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents,
          systemInstruction: { parts: [{ text: EVIDENCE_PROMPT }] },
          generationConfig: {
            temperature: 0,
            maxOutputTokens: 1024,
          },
        }),
        signal: AbortSignal.timeout(8000),
      })

      if (!response.ok) continue

      const payload = (await response.json().catch(() => null)) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
      } | null
      const text = payload?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim() ?? ""
      if (text) {
        const evidence = parseEvidence(text)
        if (evidence) return evidence
      }
    } catch {
      // network / upstream failure — evidence is optional, never fatal
    }
  }

  return null
}
