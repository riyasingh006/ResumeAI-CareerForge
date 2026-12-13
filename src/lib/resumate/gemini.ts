export interface ResuMateChatTurn {
  role: "user" | "assistant"
  content: string
}

export class ResuMateError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ResuMateError"
    this.status = status
  }
}

function friendlyMessage(status: number, message: string): string {
  if (status === 503) {
    return "ResuMate isn't fully set up yet. The Gemini API key hasn't been configured on the server."
  }
  if (status === 429) {
    return "ResuMate is rate-limited right now. Please try again in a moment."
  }
  if (status === 400) {
    return "ResuMate couldn't process that message. Please try rephrasing it."
  }
  if (status === 502) {
    return "ResuMate couldn't reach the AI service. Please try again."
  }
  if (message) return message
  return "Something went wrong. Please try again."
}

export async function getResuMateReply(
  prompt: string,
  history: ResuMateChatTurn[] = []
): Promise<string> {
  const response = await fetch("/api/resumate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [...history, { role: "user", content: prompt }],
    }),
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      payload && typeof (payload as { error?: unknown }).error === "string"
        ? (payload as { error: string }).error
        : `Request failed with status ${response.status}.`
    throw new ResuMateError(response.status, friendlyMessage(response.status, message))
  }

  const reply =
    payload && typeof (payload as { reply?: unknown }).reply === "string"
      ? (payload as { reply: string }).reply.trim()
      : ""

  if (!reply) {
    throw new ResuMateError(502, friendlyMessage(502, ""))
  }

  return reply
}
