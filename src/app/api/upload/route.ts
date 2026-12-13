import { NextRequest, NextResponse } from "next/server"
import { parseResume } from "@/lib/parsers/resume-parser"

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
])

const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx", "txt"])
const MAX_SIZE_BYTES = 10 * 1024 * 1024

function getExtension(filename: string): string {
  const parts = filename.split(".")
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : ""
}

interface PdfTextItem {
  str: string
  x: number
  y: number
  w: number
  fs: number
}

function buildPdfPageText(content: { items: unknown[] }): string {
  const items: PdfTextItem[] = []
  for (const raw of content.items) {
    if (typeof raw !== "object" || raw === null) continue
    const obj = raw as Record<string, unknown>
    const str = typeof obj.str === "string" ? obj.str : ""
    if (!str.trim()) continue
    const t = Array.isArray(obj.transform) ? obj.transform : []
    items.push({
      str,
      x: typeof t[4] === "number" ? t[4] : 0,
      y: typeof t[5] === "number" ? t[5] : 0,
      w: typeof obj.width === "number" ? obj.width : 0,
      fs: typeof t[0] === "number" ? Math.abs(t[0]) || 12 : 12,
    })
  }
  if (items.length === 0) return ""

  const sorted = [...items].sort((a, b) => b.y - a.y)
  const lines: PdfTextItem[][] = []
  for (const it of sorted) {
    let placed = false
    for (const line of lines) {
      if (Math.abs(it.y - line[0].y) <= Math.max(3, it.fs * 0.35)) {
        line.push(it)
        placed = true
        break
      }
    }
    if (!placed) lines.push([it])
  }
  for (const line of lines) line.sort((a, b) => a.x - b.x)

  return lines
    .map((line) => {
      let text = ""
      let prevX = 0
      let prevW = 0
      for (const it of line) {
        if (text.length > 0) {
          const gap = it.x - (prevX + prevW)
          const threshold = Math.max(24, it.fs * 1.8)
          text += gap > threshold ? "\t" : " "
        }
        text += it.str
        prevX = it.x
        prevW = it.w
      }
      return text
    })
    .join("\n")
}

async function extractTextFromFile(file: File): Promise<string> {
  const ext = getExtension(file.name)

  if (ext === "txt") {
    return file.text()
  }

  if (ext === "pdf") {
    const arrayBuffer = await file.arrayBuffer()
    const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs")
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise
    const pages: string[] = []

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      pages.push(buildPdfPageText(content))
    }

    return pages.filter((p) => p.length > 0).join("\n\n")
  }

  if (ext === "doc" || ext === "docx") {
    const mammoth = await import("mammoth")
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })
    return result.value
  }

  throw new Error(`Unsupported file type: .${ext}`)
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json(
        { error: "No file provided. Send a file in the 'file' field." },
        { status: 400 }
      )
    }

    const ext = getExtension(file.name)
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          error: `Invalid file type '.${ext}'. Allowed: PDF, DOC, DOCX, TXT.`,
        },
        { status: 400 }
      )
    }

    if (!ALLOWED_TYPES.has(file.type) && file.type !== "") {
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json(
          {
            error: `Invalid MIME type '${file.type}'. Allowed: PDF, DOC, DOCX, TXT.`,
          },
          { status: 400 }
        )
      }
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        {
          error: `File size ${(file.size / (1024 * 1024)).toFixed(1)}MB exceeds the 10MB limit.`,
        },
        { status: 400 }
      )
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "File is empty." },
        { status: 400 }
      )
    }

    const rawText = await extractTextFromFile(file)

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json(
        { error: "Could not extract text from the file. The file may be empty or image-based." },
        { status: 422 }
      )
    }

    const parsed = parseResume(rawText, file.name)

    return NextResponse.json(
      {
        success: true,
        data: {
          fileName: file.name,
          fileSize: file.size,
          fileType: ext,
          rawTextLength: rawText.length,
          resume: parsed,
        },
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    const stack = error instanceof Error ? error.stack : ""
    console.error("[/api/upload] Error:", message, "\n", stack)
    return NextResponse.json(
      { error: "Failed to process the uploaded file. Please try again." },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed. Use POST." },
    { status: 405 }
  )
}
