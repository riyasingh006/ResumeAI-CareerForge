import type { InterviewQuestion } from "@/types/interview"
import { LANGUAGE_NAMES } from "@/lib/interview-data"

const IMPORTANCE_LABELS: Record<string, string> = {
  "most-important": "🔥 Most Important",
  "frequently-asked": "⭐⭐ Frequently Asked",
  "high-probability": "⭐ High Probability",
  "intermediate": "Intermediate",
  "least-important": "Least Important",
}

const IMPORTANCE_COLORS: Record<string, string> = {
  "most-important": "#ef4444",
  "frequently-asked": "#f59e0b",
  "high-probability": "#3b82f6",
  "intermediate": "#6b7280",
  "least-important": "#9ca3af",
}

function getDifficultyLabel(d: string): string {
  const map: Record<string, string> = { easy: "Easy", medium: "Medium", hard: "Hard", mixed: "Mixed", faang: "FAANG" }
  return map[d] || d
}

function getCategoryLabel(c: string): string {
  const map: Record<string, string> = {
    technical: "Technical", coding: "Coding", hr: "HR",
    behavioral: "Behavioral", "resume-based": "Resume Based", "mock-interview": "Mock Interview"
  }
  return map[c] || c
}

function importanceScore(imp: string): number {
  const order: Record<string, number> = {
    "most-important": 5, "frequently-asked": 4, "high-probability": 3,
    "intermediate": 2, "least-important": 1
  }
  return order[imp] || 0
}

export function exportToJSON(questions: InterviewQuestion[], category: string, technology?: string, company?: string): string {
  return JSON.stringify({
    exportDate: new Date().toISOString(),
    category: getCategoryLabel(category),
    technology: technology ? LANGUAGE_NAMES[technology] || technology : undefined,
    company,
    totalQuestions: questions.length,
    questions: questions.map(q => ({
      question: q.question,
      difficulty: getDifficultyLabel(q.difficulty),
      importance: IMPORTANCE_LABELS[q.importance],
      answers: q.answers.map(a => ({ type: a.type, content: a.content })),
      tips: q.tips,
      strategy: q.strategy ? {
        howInterviewerExpects: q.strategy.howInterviewerExpects,
        mistakesToAvoid: q.strategy.mistakesToAvoid,
        followUpQuestions: q.strategy.followUpQuestions,
      } : undefined,
      codingSolution: q.codingSolution ? {
        optimized: { approach: q.codingSolution.optimized.approach, timeComplexity: q.codingSolution.optimized.timeComplexity },
        bruteForce: { approach: q.codingSolution.bruteForce.approach, timeComplexity: q.codingSolution.bruteForce.timeComplexity },
      } : undefined,
    })),
  }, null, 2)
}

export function exportToHTML(questions: InterviewQuestion[], category: string, technology?: string, company?: string): string {
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Interview Questions - ${getCategoryLabel(category)}</title>
<style>
  @page { margin: 20mm; }
  body { font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; max-width: 900px; margin: 0 auto; padding: 40px 20px; color: #1a1a2e; line-height: 1.7; }
  .cover { text-align: center; padding: 80px 0; border-bottom: 3px solid #3b82f6; margin-bottom: 40px; }
  .cover h1 { font-size: 2.5em; margin-bottom: 10px; color: #1e293b; }
  .cover .meta { color: #64748b; font-size: 1.1em; }
  .cover .badge-row { display: flex; justify-content: center; gap: 12px; margin-top: 20px; flex-wrap: wrap; }
  .cover .badge { padding: 6px 16px; border-radius: 20px; font-size: 0.85em; font-weight: 600; }
  .question { margin-bottom: 40px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; page-break-inside: avoid; }
  .q-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .q-num { font-weight: 700; color: #3b82f6; font-size: 1.1em; }
  .q-badge { padding: 4px 12px; border-radius: 6px; font-size: 0.8em; font-weight: 600; }
  .q-text { font-size: 1.1em; font-weight: 600; margin-bottom: 16px; line-height: 1.5; }
  .section-title { font-size: 0.9em; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; margin: 16px 0 8px; }
  .answer { background: #f8fafc; padding: 16px; border-radius: 8px; margin-bottom: 12px; white-space: pre-wrap; }
  .answer-label { font-weight: 600; font-size: 0.85em; margin-bottom: 4px; }
  .strategy li, .tips li { margin-bottom: 4px; }
  .code-block { background: #1e293b; color: #e2e8f0; padding: 16px; border-radius: 8px; font-family: 'JetBrains Mono', 'Fira Code', monospace; font-size: 0.85em; overflow-x: auto; white-space: pre; }
  .complexity { display: flex; gap: 20px; margin: 8px 0; font-size: 0.9em; }
  .complexity span { padding: 4px 10px; background: #f1f5f9; border-radius: 4px; }
  .summary { margin-top: 40px; padding: 24px; background: #f0f9ff; border-radius: 12px; text-align: center; }
  .summary-item { display: inline-block; margin: 0 20px; }
  .summary-num { font-size: 2em; font-weight: 700; color: #3b82f6; }
  .summary-label { font-size: 0.85em; color: #64748b; }
  .footer { text-align: center; margin-top: 40px; color: #94a3b8; font-size: 0.85em; }
</style>
</head>
<body>
<div class="cover">
  <h1>Interview Preparation Guide</h1>
  <p class="meta">${getCategoryLabel(category)}${technology ? ` • ${LANGUAGE_NAMES[technology] || technology}` : ''}${company ? ` • ${company}` : ''}</p>
  <div class="badge-row">
    <span class="badge" style="background:#dbeafe;color:#2563eb">${questions.length} Questions</span>
    <span class="badge" style="background:#fef3c7;color:#d97706">AI-Powered Answers</span>
    <span class="badge" style="background:#f0fdf4;color:#16a34a">Interview Ready</span>
  </div>
</div>
`
  questions.forEach((q, i) => {
    const impColor = IMPORTANCE_COLORS[q.importance] || "#6b7280"
    html += `<div class="question">
<div class="q-header">
  <span class="q-num">Question ${i + 1}</span>
  <span class="q-badge" style="background:${impColor}22;color:${impColor}">${IMPORTANCE_LABELS[q.importance] || q.importance}</span>
</div>
<div class="q-text">${q.question}</div>
<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
  <span style="padding:2px 10px;border-radius:4px;font-size:0.8em;background:#f1f5f9">${getDifficultyLabel(q.difficulty)}</span>
</div>
`
    q.answers.forEach(a => {
      html += `<div class="section-title">${a.type.charAt(0).toUpperCase() + a.type.slice(1)} Answer</div>
<div class="answer">${a.content}</div>`
    })
    if (q.strategy) {
      html += `<div class="section-title">Answer Strategy</div>
<ul class="strategy">
  <li><strong>Why Strong:</strong> ${q.strategy.whyStrong}</li>
  <li><strong>Mistakes to Avoid:</strong><ul>${q.strategy.mistakesToAvoid.map(m => `<li>${m}</li>`).join("")}</ul></li>
  <li><strong>Follow-up Questions:</strong><ul>${q.strategy.followUpQuestions.map(f => `<li>${f}</li>`).join("")}</ul></li>
</ul>`
    }
    if (q.codingSolution) {
      html += `<div class="section-title">Coding Solution</div>
<div class="section-title" style="margin-top:8px;color:#059669">Optimized Approach</div>
<p>${q.codingSolution.optimized.approach}</p>
<div class="code-block">${q.codingSolution.optimized.code}</div>
<div class="complexity">
  <span>⏱ ${q.codingSolution.optimized.timeComplexity}</span>
  <span>💾 ${q.codingSolution.optimized.spaceComplexity}</span>
</div>
<div class="section-title" style="margin-top:8px;color:#dc2626">Brute Force</div>
<p>${q.codingSolution.bruteForce.approach}</p>
<div class="code-block">${q.codingSolution.bruteForce.code}</div>
<div class="complexity">
  <span>⏱ ${q.codingSolution.bruteForce.timeComplexity}</span>
  <span>💾 ${q.codingSolution.bruteForce.spaceComplexity}</span>
</div>`
    }
    if (q.tips.length > 0) {
      html += `<div class="section-title">Tips</div>
<ul class="tips">${q.tips.map(t => `<li>${t}</li>`).join("")}</ul>`
    }
    html += `</div>`
  })
  html += `<div class="summary">
<h3>Summary</h3>
<div class="summary-item"><div class="summary-num">${questions.length}</div><div class="summary-label">Total Questions</div></div>
<div class="summary-item"><div class="summary-num">${questions.filter(q => importanceScore(q.importance) >= 4).length}</div><div class="summary-label">High Priority</div></div>
<div class="summary-item"><div class="summary-num">${questions.filter(q => q.difficulty === "hard" || q.difficulty === "faang").length}</div><div class="summary-label">Challenging</div></div>
</div>
<div class="footer">Generated by Resume Analyzer • ${new Date().toLocaleDateString()}</div>
</body></html>`
  return html
}

export function downloadPDF(questions: InterviewQuestion[], category: string, technology?: string, company?: string): void {
  const html = exportToHTML(questions, category, technology, company)
  const blob = new Blob([html], { type: "text/html" })
  const url = URL.createObjectURL(blob)

  const iframe = document.createElement("iframe")
  iframe.style.display = "none"
  document.body.appendChild(iframe)
  iframe.src = url
  iframe.onload = () => {
    setTimeout(() => {
      iframe.contentWindow?.print()
      setTimeout(() => {
        document.body.removeChild(iframe)
        URL.revokeObjectURL(url)
      }, 1000)
    }, 500)
  }
}

export function downloadDOCX(questions: InterviewQuestion[], category: string, technology?: string, company?: string): void {
  const html = exportToHTML(questions, category, technology, company)
  const blob = new Blob([html], { type: "application/msword" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `interview-questions-${category}.doc`
  a.click()
  URL.revokeObjectURL(url)
}

export function copyToClipboard(questions: InterviewQuestion[]): void {
  const text = questions.map((q, i) => {
    let s = `Q${i + 1}: ${q.question}\nDifficulty: ${getDifficultyLabel(q.difficulty)}\nImportance: ${IMPORTANCE_LABELS[q.importance]}\n\nAnswers:\n`
    q.answers.forEach(a => {
      s += `\n[${a.type.charAt(0).toUpperCase() + a.type.slice(1)}]\n${a.content}\n`
    })
    return s
  }).join("\n---\n")
  navigator.clipboard.writeText(text)
}

export function printQuestions(questions: InterviewQuestion[], category: string, technology?: string, company?: string): void {
  const html = exportToHTML(questions, category, technology, company)
  const win = window.open("", "_blank")
  if (!win) return
  win.document.write(html)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 500)
}

export function getImportanceLabel(imp: string): string {
  return IMPORTANCE_LABELS[imp] || imp
}

export function getImportanceColor(imp: string): string {
  return IMPORTANCE_COLORS[imp] || "#6b7280"
}
