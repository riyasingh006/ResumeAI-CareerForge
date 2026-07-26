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

async function extractTextFromFile(file: File): Promise<string> {
  const ext = getExtension(file.name)

  if (ext === "txt") {
    return file.text()
  }

  if (ext === "pdf") {
    const arrayBuffer = await file.arrayBuffer()
    const pdfjsLib = await import("pdfjs-dist")
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    const pages: string[] = []

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
      pages.push(pageText)
    }

    return pages.join("\n\n")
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
    console.error("[/api/upload] Error:", message)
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
