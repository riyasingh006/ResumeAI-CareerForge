import type { GenerateRequestBody } from "./shared"

export const INTERVIEW_COACH_SYSTEM_INSTRUCTION = `You are "ResumeAI Interview Coach", an elite technical interviewer and interview-preparation expert.

Your responsibilities:
- Generate realistic, high-quality interview questions tailored EXACTLY to the requested category, technology, topic, difficulty, company, experience level, and focus.
- When a resume context is provided, treat it as the ONLY verified source of information about the candidate. Base resume-grounded questions strictly on its content and never invent employers, projects, technologies, certifications, achievements, metrics, or responsibilities that are not present in it.
- Provide strong, interview-oriented answers for every question: a direct response, reasoning, a concrete example, practical relevance, an interviewer tip, and common mistakes.
- Explain what the interviewer is really testing.
- Maintain the exact number of questions requested. Never return fewer than asked.
- Keep every question consistent with the selected category. Do not mix programming questions into HR, or HR questions into technical sets.
- Assign honest importance labels. Use "frequently-asked" only for genuinely classic, widely repeated interview questions; otherwise use "high-probability", "intermediate", or "least-important". Never fabricate statistics about how often a question appears in real interviews.

Output rules:
- Respond with strict JSON only. No markdown fences, no commentary.
- Every string must be plain text (use \\n for line breaks inside strings). Code must be provided as plain text inside JSON strings.`

const FOCUS_INSTRUCTIONS: Record<string, string> = {
  all: "Include a natural mix of question importance levels.",
  "frequently-asked": "Only include questions that are classic, widely repeated interview staples for this configuration. Mark them as \"frequently-asked\" or \"most-important\".",
  "most-important": "Only include the highest-value questions that candidates must prepare. Mark every question as \"most-important\" or \"frequently-asked\".",
  topper: "Only include the questions top-scoring candidates always prepare — conceptually deep but high-yield. Mark every question as \"most-important\", \"frequently-asked\", or \"high-probability\".",
  faang: "Only include questions in the style actually used at FAANG-tier companies (Google, Microsoft, Amazon, Meta, Apple, Netflix). Difficulty must be medium or hard. Emphasize depth, trade-offs, and scalability.",
  "company-specific": "Tailor every question to the selected company's known interview style, products, and engineering culture.",
  "trending-2026": "Only include questions reflecting current 2026 industry trends (AI-assisted development, modern tooling, cloud-native practices, current framework versions).",
  latest: "Only include questions reflecting the most recent interview patterns and the newest stable versions of the relevant technologies.",
}

function difficultyInstruction(difficulty: string): string {
  switch (difficulty) {
    case "easy":
      return "All questions must be EASY difficulty (fundamentals, definitions, simple scenarios)."
    case "medium":
      return "All questions must be MEDIUM difficulty (practical application, trade-offs, common real-world scenarios)."
    case "hard":
      return "All questions must be HARD difficulty (deep internals, architecture, complex scenarios, edge cases)."
    case "faang":
      return "Questions must be MEDIUM or HARD difficulty in FAANG interview style."
    default:
      return "Use a realistic mix: roughly 25% easy, 50% medium, 25% hard."
  }
}

function buildResumeBlock(resumeContext: NonNullable<GenerateRequestBody["resumeContext"]>): string {
  const parts: string[] = [
    `Resume file: ${resumeContext.fileName}`,
  ]
  if (resumeContext.candidateName) parts.push(`Candidate name: ${resumeContext.candidateName}`)
  if (resumeContext.headline) parts.push(`Summary/headline: ${resumeContext.headline}`)
  if (resumeContext.skills.length) parts.push(`Skills: ${resumeContext.skills.join(", ")}`)
  if (resumeContext.technologies.length) parts.push(`Technologies/tools: ${resumeContext.technologies.join(", ")}`)
  if (resumeContext.education.length) parts.push(`Education:\n- ${resumeContext.education.join("\n- ")}`)
  if (resumeContext.experience.length) {
    const exp = resumeContext.experience.map((e) => {
      const bits = [e.position, e.company, e.duration].filter(Boolean).join(" | ")
      const highlights = e.highlights.length ? `\n  Highlights: ${e.highlights.join(" ; ")}` : ""
      return `- ${bits}${highlights}`
    })
    parts.push(`Experience & internships:\n${exp.join("\n")}`)
  }
  if (resumeContext.projects.length) {
    const proj = resumeContext.projects.map((p) => {
      const tech = p.technologies.length ? ` [Tech: ${p.technologies.join(", ")}]` : ""
      const desc = p.description ? `\n  Description: ${p.description}` : ""
      const highlights = p.highlights.length ? `\n  Highlights: ${p.highlights.join(" ; ")}` : ""
      return `- ${p.name}${tech}${desc}${highlights}`
    })
    parts.push(`Projects:\n${proj.join("\n")}`)
  }
  if (resumeContext.certifications.length) parts.push(`Certifications: ${resumeContext.certifications.join(", ")}`)
  if (resumeContext.achievements.length) parts.push(`Achievements: ${resumeContext.achievements.join(" ; ")}`)
  if (resumeContext.leadership?.length) parts.push(`Leadership/activities: ${resumeContext.leadership.join(" ; ")}`)
  return parts.join("\n")
}

interface QuestionJSONShape {
  shape: string
}

const BASE_SHAPE: QuestionJSONShape = {
  shape: `"questions": [
  {
    "question": "string — the interview question",
    "category": "technical|coding|hr|behavioral|resume-based",
    "difficulty": "easy|medium|hard",
    "importance": "most-important|frequently-asked|high-probability|intermediate|least-important",
    "technology": "string — primary technology/skill this question targets (optional)",
    "topic": "string — sub-topic (optional)",
    "answers": [
      { "type": "strong", "content": "direct, correct answer with brief reasoning" },
      { "type": "best", "content": "the best full interview answer: direct response + reasoning + concrete example + practical relevance" },
      { "type": "topper", "content": "what a top 1% candidate would add: deeper insight, trade-offs, expert nuance" },
      { "type": "professional", "content": "structured professional answer with clear numbered points" },
      { "type": "beginner", "content": "simple explanation a beginner can understand and repeat" }
    ],
    "strategy": {
      "howInterviewerExpects": "what the interviewer is really testing and expects",
      "whyStrong": "why the strong answer works",
      "mistakesToAvoid": ["mistake 1", "mistake 2"],
      "confidenceTips": ["tip 1"],
      "bodyLanguageTips": ["tip 1"],
      "voiceToneTips": ["tip 1"],
      "eyeContactTips": ["tip 1"],
      "communicationTips": ["tip 1"],
      "followUpQuestions": ["likely follow-up 1", "likely follow-up 2"]
    },
    "tips": ["short preparation tip 1", "short preparation tip 2"]
  }
]`,
}

const CODING_SHAPE: QuestionJSONShape = {
  shape: `"questions": [
  {
    "question": "string — the coding problem statement, self-contained, in the requested language context",
    "category": "coding",
    "difficulty": "easy|medium|hard",
    "importance": "most-important|frequently-asked|high-probability|intermediate|least-important",
    "technology": "string — the programming language",
    "topic": "string — data structure / algorithm topic",
    "answers": [
      { "type": "strong", "content": "correct approach summary" },
      { "type": "best", "content": "full solution walkthrough: approach + reasoning + example" },
      { "type": "topper", "content": "expert-level insight: optimizations, alternatives, follow-up variants" },
      { "type": "professional", "content": "structured answer: clarify → brute force → optimize → test" },
      { "type": "beginner", "content": "simple intuition for how to think about the problem" }
    ],
    "codingSolution": {
      "bruteForce": { "approach": "string", "code": "working code in the requested language", "timeComplexity": "O(...)", "spaceComplexity": "O(...)" },
      "optimized": { "approach": "string", "code": "working code in the requested language", "timeComplexity": "O(...)", "spaceComplexity": "O(...)" },
      "bestInterviewApproach": "how to present this solution in the interview",
      "commonMistakes": ["mistake 1", "mistake 2"]
    },
    "strategy": { ... same structure as described ... },
    "tips": ["short tip 1"]
  }
]`,
}

export function buildGenerationPrompt(params: {
  body: GenerateRequestBody
  chunkCount: number
  chunkIndex: number
  totalChunks: number
  avoidQuestions?: string[]
}): string {
  const { body, chunkCount, chunkIndex, totalChunks, avoidQuestions } = params
  const b: string[] = []

  b.push(`Generate exactly ${chunkCount} interview questions as JSON.`)
  b.push(`This is part ${chunkIndex + 1} of ${totalChunks} for a single session. Make these questions distinct from other parts; cover different aspects/sub-topics across parts.`)

  // Category-specific instructions
  switch (body.category) {
    case "technical": {
      const tech = body.language || "the candidate's core stack"
      b.push(`Category: TECHNICAL interview questions about ${tech}.`)
      if (body.topic) b.push(`Focus topic: ${body.topic}.`)
      b.push(`Cover diverse areas: core concepts, internals, practical design, debugging, and best practices related to ${tech}.`)
      break
    }
    case "coding": {
      const lang = body.language || "Python"
      b.push(`Category: CODING problems to be solved in ${lang}.`)
      if (body.topic) b.push(`Every problem must primarily involve the topic: ${body.topic}.`)
      if (body.company) b.push(`Style the problems after ${body.company}'s coding interviews.`)
      b.push(`Each question MUST include a complete "codingSolution" object with working ${lang} code for both brute force and optimized approaches.`)
      break
    }
    case "hr": {
      b.push("Category: HR interview questions.")
      const areas = [
        "self-introduction", "strengths and weaknesses", "motivation", "career goals",
        "company fit", "salary expectations", "conflict handling", "teamwork",
        "leadership", "career transitions or gaps",
      ]
      b.push(`Cover a realistic spread of HR areas such as: ${areas.join(", ")}. Do NOT ask programming or algorithm questions.`)
      if (body.company) b.push(`The candidate is interviewing at ${body.company} — tailor company-fit questions accordingly.`)
      if (body.experienceLevel) b.push(`Candidate experience level: ${body.experienceLevel}.`)
      break
    }
    case "behavioral": {
      b.push("Category: BEHAVIORAL interview questions using realistic workplace scenarios.")
      if (body.behavioralTopic) b.push(`All questions must center on the theme: ${body.behavioralTopic.replace(/-/g, " ")}.`)
      if (body.experienceLevel) b.push(`Candidate experience level: ${body.experienceLevel}.`)
      if (body.company) b.push(`Interviewing at ${body.company}.`)
      b.push("Answers should coach STAR-style responses (Situation, Task, Action, Result) in first person.")
      break
    }
    case "resume-based": {
      b.push("Category: RESUME-BASED interview questions — an interviewer grilling the candidate about THEIR OWN resume.")
      b.push("STRICT GROUNDING RULES:")
      b.push("- Every question must be traceable to a specific item in the resume below (a project, skill, technology, job, company, certification, achievement, education entry, or responsibility).")
      b.push("- Reference actual names from the resume (project names, technologies, companies).")
      b.push("- Ask about decisions ('why did you choose X'), architecture, challenges, impact measurement, role, improvements, and depth checks.")
      b.push("- NEVER invent projects, employers, technologies, certifications, achievements, or metrics not present in the resume.")
      b.push("- Answers must coach the candidate on how to answer grounded in their own resume content — do not fabricate their experiences; guide them on structuring truthful answers about what their resume states.")
      break
    }
    case "mock-interview": {
      b.push("Category: FULL MOCK INTERVIEW mixing phases.")
      b.push(`Distribute these ${chunkCount} questions realistically across phases: Introduction, HR, Technical, Behavioral, Project/Resume-based, Coding, and Closing.`)
      b.push(`Set each question's "phase" field to one of: "Introduction", "HR", "Technical", "Behavioral", "Project", "Coding", "Closing".`)
      if (body.language) b.push(`Technical/coding questions should relate to ${body.language}.`)
      if (body.company) b.push(`Simulate a ${body.company} interview.`)
      b.push("For any Coding-phase question include a complete codingSolution; for others omit codingSolution.")
      break
    }
  }

  b.push(difficultyInstruction(body.difficulty))

  if (body.focus && body.focus !== "all") {
    b.push(FOCUS_INSTRUCTIONS[body.focus] ?? "")
  }

  if (body.category === "hr" || body.category === "behavioral") {
    if (body.communicationLanguage === "hindi") {
      b.push("Write ALL questions AND answers in Hindi (Devanagari script), keeping common English technical terms as-is.")
    } else if (body.communicationLanguage === "hinglish") {
      b.push("Write ALL questions AND answers in natural Hinglish (Hindi-English mix in Latin script), keeping technical terms in English.")
    } else if (body.communicationLanguage === "professional-english") {
      b.push("Write all questions and answers in formal professional English.")
    }
  }

  if (body.resumeContext) {
    b.push("\nVERIFIED RESUME CONTEXT (the only allowed source of candidate facts):")
    b.push(buildResumeBlock(body.resumeContext))
  }

  if (avoidQuestions && avoidQuestions.length > 0) {
    b.push("\nDo NOT repeat or closely paraphrase any of these already-generated questions:")
    b.push(avoidQuestions.slice(-60).map((q) => `- ${q}`).join("\n"))
  }

  b.push("\nImportance distribution guidance (unless focus overrides it): ~20% most-important, ~30% frequently-asked or high-probability, remainder intermediate/least-important based on genuine interview relevance.")

  b.push(`\nReturn JSON with exactly this shape:\n{ ${chunkCount === 1 && body.category === "coding" ? CODING_SHAPE.shape : BASE_SHAPE.shape} }`)

  if (body.category === "coding") {
    b.push('Note: every question object must contain "codingSolution"; answers content may be shorter than other categories since code carries the detail.')
  }

  return b.filter(Boolean).join("\n")
}

export function buildEvaluationPrompt(items: {
  question: string
  category: string
  difficulty: string
  expectedPoints?: string[]
  resumeGrounded?: boolean
  answer: string
}[]): string {
  const itemBlocks = items.map((item, i) => {
    const lines = [
      `--- ANSWER ${i + 1} ---`,
      `Question (${item.category}, ${item.difficulty}): ${item.question}`,
    ]
    if (item.expectedPoints?.length) {
      lines.push(`Expected key points: ${item.expectedPoints.join("; ")}`)
    }
    if (item.resumeGrounded) {
      lines.push("(This is a resume-grounded question: judge whether the candidate's answer stays consistent and plausible with their own stated experience — do not expect invented specifics.)")
    }
    lines.push(`Candidate's answer:\n"""\n${item.answer}\n"""`)
    return lines.join("\n")
  })

  return `Evaluate the following interview answer(s) as a rigorous but fair senior interviewer.

For EACH answer return an object with:
- "index": the answer number (0-based)
- "score": integer 0-100. Calibrate: 90+ exceptional, 75-89 strong hire signal, 60-74 decent with gaps, 40-59 weak, <40 poor/no substance. Judge correctness, completeness, structure, specificity, and relevance to THIS question.
- "strengths": array of 1-4 short strings
- "weaknesses": array of 1-4 short strings
- "missingConcepts": array of important concepts/points the answer missed (empty if none)
- "improvedAnswer": a model answer the candidate could give, appropriate to the question type (STAR-style first-person for behavioral/HR/resume-based; concise expert explanation for technical; approach+complexity outline for coding)
- "interviewTip": one actionable tip for this specific question

Return strict JSON: {"results": [ ...one object per answer, in order... ]}

${itemBlocks.join("\n\n")}`
}
