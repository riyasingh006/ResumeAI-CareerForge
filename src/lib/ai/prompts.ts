import type { ResumeData, CoverLetterType } from "@/types"

export function resumeAnalysisPrompt(resume: ResumeData): string {
  return `You are an expert ATS (Applicant Tracking System) and resume analyst. Analyze the following resume and provide a comprehensive evaluation.

RESUME CONTENT:
Name: ${resume.personalInfo.name}
Email: ${resume.personalInfo.email}
Phone: ${resume.personalInfo.phone}
LinkedIn: ${resume.personalInfo.linkedin}
GitHub: ${resume.personalInfo.github}
Portfolio: ${resume.personalInfo.portfolio}
Location: ${resume.personalInfo.location}
Summary: ${resume.personalInfo.summary}

Education:
${resume.education.map((e) => `- ${e.degree} in ${e.field} from ${e.institution} (${e.startDate} - ${e.endDate}) GPA: ${e.gpa}\n  Highlights: ${e.highlights.join("; ")}`).join("\n")}

Experience:
${resume.experience.map((e) => `- ${e.position} at ${e.company} (${e.startDate} - ${e.current ? "Present" : (e.endDate || "N/A")})\n  ${e.description}\n  Highlights: ${e.highlights.join("; ")}`).join("\n")}

Skills:
${resume.skills.map((s) => `- ${s.category}: ${s.skills.map((sk) => `${sk.name} (${sk.level})`).join(", ")}`).join("\n")}

Projects:
${resume.projects.map((p) => `- ${p.name}: ${p.description}\n  Technologies: ${p.technologies.join(", ")}\n  Highlights: ${p.highlights.join("; ")}`).join("\n")}

Certifications:
${resume.certifications.map((c) => `- ${c.name} by ${c.issuer} (${c.date})`).join("\n")}

Achievements: ${resume.achievements.join(", ")}
Languages: ${resume.languages.join(", ")}
Publications: ${resume.publications.join(", ")}

Provide your analysis as a JSON object with this exact structure:
{
  "overallScore": <number 0-100>,
  "categories": [
    { "name": "Format & Structure", "score": <0-100>, "weight": 10, "feedback": "<feedback>" },
    { "name": "Contact Information", "score": <0-100>, "weight": 8, "feedback": "<feedback>" },
    { "name": "Skills Presentation", "score": <0-100>, "weight": 15, "feedback": "<feedback>" },
    { "name": "Experience Quality", "score": <0-100>, "weight": 18, "feedback": "<feedback>" },
    { "name": "Education", "score": <0-100>, "weight": 10, "feedback": "<feedback>" },
    { "name": "Projects", "score": <0-100>, "weight": 12, "feedback": "<feedback>" },
    { "name": "Certifications", "score": <0-100>, "weight": 7, "feedback": "<feedback>" },
    { "name": "Grammar & Language", "score": <0-100>, "weight": 5, "feedback": "<feedback>" },
    { "name": "Action Verbs Usage", "score": <0-100>, "weight": 5, "feedback": "<feedback>" },
    { "name": "Achievement Impact", "score": <0-100>, "weight": 10, "feedback": "<feedback>" }
  ],
  "strengths": ["<strength1>", "<strength2>"],
  "weaknesses": ["<weakness1>", "<weakness2>"],
  "grammarSuggestions": ["<suggestion1>"],
  "formattingSuggestions": ["<suggestion1>"],
  "achievementSuggestions": ["<suggestion1>"],
  "projectSuggestions": ["<suggestion1>"],
  "certificationSuggestions": ["<suggestion1>"],
  "internshipSuggestions": ["<suggestion1>"],
  "salaryEstimate": "<estimated salary range>",
  "interviewReadinessScore": <0-100>,
  "hiringProbability": <0-100>,
  "resumeRanking": "Top X% of resumes",
  "recruiterImpression": "<1-2 sentence impression>",
  "resumeQuality": <0-100>
}

Return ONLY the JSON object, no other text.`
}

export function jobMatchPrompt(resume: ResumeData, jobDescription: string): string {
  return `You are an expert ATS matching system. Compare the following resume against the job description and provide a detailed match analysis.

JOB DESCRIPTION:
${jobDescription}

RESUME:
Name: ${resume.personalInfo.name}
Summary: ${resume.personalInfo.summary}
Skills: ${resume.skills.map((s) => s.skills.map((sk) => sk.name).join(", ")).join("; ")}
Experience: ${resume.experience.map((e) => `${e.position} at ${e.company}: ${e.description}`).join("\n")}
Education: ${resume.education.map((e) => `${e.degree} in ${e.field} from ${e.institution}`).join("\n")}
Projects: ${resume.projects.map((p) => `${p.name}: ${p.description} (${p.technologies.join(", ")})`).join("\n")}
Certifications: ${resume.certifications.map((c) => c.name).join(", ")}

Provide your analysis as a JSON object with this exact structure:
{
  "matchPercentage": <number 0-100>,
  "missingKeywords": ["<keyword1>", "<keyword2>"],
  "missingSkills": ["<skill1>", "<skill2>"],
  "keywordDensity": [
    { "keyword": "<keyword>", "count": <number>, "importance": "high"|"medium"|"low" }
  ],
  "suggestions": ["<suggestion1>", "<suggestion2>"],
  "improvementPlan": ["<step1>", "<step2>"],
  "atsCompatibility": <0-100>,
  "interviewProbability": <0-100>
}

Return ONLY the JSON object, no other text.`
}

export function coverLetterPrompt(
  resume: ResumeData,
  jobTitle: string,
  company: string,
  jobDescription: string,
  type: CoverLetterType
): string {
  const typeInstructions: Record<CoverLetterType, string> = {
    professional: "Write a professional, formal cover letter suitable for experienced professionals applying to established companies.",
    internship: "Write an enthusiastic cover letter for a student or recent graduate applying for an internship. Emphasize learning ability, academic projects, and eagerness to contribute.",
    sde: "Write a cover letter for a Software Development Engineer position. Highlight technical skills, coding proficiency, system design knowledge, and relevant projects.",
    "ai-engineer": "Write a cover letter for an AI Engineer position. Emphasize machine learning expertise, deep learning frameworks, data pipeline experience, and AI/ML projects.",
    "data-scientist": "Write a cover letter for a Data Scientist position. Highlight statistical analysis skills, data visualization, Python/R proficiency, and analytical projects.",
  }

  return `You are a professional cover letter writer. ${typeInstructions[type]}

CANDIDATE PROFILE:
Name: ${resume.personalInfo.name}
Summary: ${resume.personalInfo.summary}
Skills: ${resume.skills.map((s) => s.skills.map((sk) => sk.name).join(", ")).join("; ")}
Experience: ${resume.experience.map((e) => `${e.position} at ${e.company}: ${e.description}`).join("\n")}
Education: ${resume.education.map((e) => `${e.degree} in ${e.field} from ${e.institution}`).join("\n")}
Projects: ${resume.projects.map((p) => `${p.name}: ${p.description}`).join("\n")}
Certifications: ${resume.certifications.map((c) => c.name).join(", ")}
Achievements: ${resume.achievements.join("; ")}

POSITION:
Title: ${jobTitle}
Company: ${company}
Job Description: ${jobDescription}

Write a compelling cover letter (3-4 paragraphs) that:
1. Opens with a strong hook connecting the candidate to the company/role
2. Highlights 2-3 most relevant qualifications with specific examples
3. Demonstrates knowledge of the company
4. Closes with a confident call to action

Return the cover letter as plain text, properly formatted with paragraphs separated by blank lines.`
}

export function interviewQuestionsPrompt(
  resume: ResumeData,
  category: "technical" | "hr" | "behavioral" | "coding" | "resume-based",
  jobDescription?: string
): string {
  const categoryInstructions: Record<string, string> = {
    technical: "Generate technical interview questions related to the candidate's tech stack and role.",
    hr: "Generate HR/soft-skill interview questions about culture fit, career goals, and motivation.",
    behavioral: "Generate behavioral interview questions using the STAR method (Situation, Task, Action, Result).",
    coding: "Generate coding/algorithm interview questions appropriate for the candidate's skill level.",
    "resume-based": "Generate questions the interviewer might ask based on specific resume entries.",
  }

  return `You are an experienced technical interviewer. ${categoryInstructions[category]}

CANDIDATE PROFILE:
Name: ${resume.personalInfo.name}
Skills: ${resume.skills.map((s) => `${s.category}: ${s.skills.map((sk) => `${sk.name} (${sk.level})`).join(", ")}`).join("\n")}
Experience: ${resume.experience.map((e) => `${e.position} at ${e.company}: ${e.description}\nHighlights: ${e.highlights.join("; ")}`).join("\n")}
Projects: ${resume.projects.map((p) => `${p.name}: ${p.description} (${p.technologies.join(", ")})`).join("\n")}
Education: ${resume.education.map((e) => `${e.degree} in ${e.field}`).join("\n")}
${jobDescription ? `\nTarget Job: ${jobDescription}` : ""}

Generate exactly 8 interview questions with detailed answers, tips, and difficulty levels.

Return a JSON array with this exact structure:
[
  {
    "id": "1",
    "category": "${category}",
    "question": "<the question>",
    "answer": "<a comprehensive model answer>",
    "difficulty": "easy"|"medium"|"hard",
    "tips": ["<tip1>", "<tip2>"]
  }
]

Return ONLY the JSON array, no other text.`
}

export function skillGapPrompt(resume: ResumeData, targetRole: string): string {
  return `You are a career development expert. Analyze the skill gap between the candidate's current profile and the target role.

TARGET ROLE: ${targetRole}

CANDIDATE PROFILE:
Skills: ${resume.skills.map((s) => `${s.category}: ${s.skills.map((sk) => `${sk.name} (${sk.level})`).join(", ")}`).join("\n")}
Experience: ${resume.experience.map((e) => `${e.position} at ${e.company}: ${e.description}`).join("\n")}
Projects: ${resume.projects.map((p) => `${p.name}: ${p.technologies.join(", ")}`).join("\n")}
Education: ${resume.education.map((e) => `${e.degree} in ${e.field}`).join("\n")}

Provide a comprehensive skill gap analysis as a JSON object with this exact structure:
{
  "missingSkills": ["<skill1>", "<skill2>", "<skill3>"],
  "roadmap": [
    {
      "skill": "<skill name>",
      "level": "beginner|intermediate|advanced",
      "duration": "<estimated time>",
      "steps": ["<step1>", "<step2>"]
    }
  ],
  "courses": [
    {
      "title": "<course title>",
      "platform": "<platform>",
      "url": "<url>",
      "rating": <1-5>,
      "duration": "<duration>"
    }
  ],
  "certifications": [
    {
      "name": "<cert name>",
      "issuer": "<issuer>",
      "url": "<url>",
      "difficulty": "easy|medium|hard"
    }
  ],
  "projects": [
    {
      "title": "<project title>",
      "description": "<description>",
      "technologies": ["<tech1>", "<tech2>"],
      "difficulty": "easy|medium|hard"
    }
  ],
  "youtubeResources": [
    {
      "title": "<video title>",
      "channel": "<channel name>",
      "url": "<url>",
      "duration": "<duration>"
    }
  ],
  "githubRepos": [
    {
      "name": "<repo name>",
      "url": "<url>",
      "stars": <number>,
      "description": "<description>"
    }
  ],
  "leetcodeProblems": [
    {
      "title": "<problem title>",
      "difficulty": "Easy|Medium|Hard",
      "url": "<url>",
      "topic": "<topic>"
    }
  ]
}

Return ONLY the JSON object, no other text.`
}

export function resumeSummaryPrompt(resume: ResumeData): string {
  return `You are a professional resume writer. Generate an optimized professional summary for the following resume.

Name: ${resume.personalInfo.name}
Experience: ${resume.experience.map((e) => `${e.position} at ${e.company} (${e.startDate} - ${e.endDate})`).join("\n")}
Skills: ${resume.skills.map((s) => s.skills.map((sk) => sk.name).join(", ")).join("; ")}
Education: ${resume.education.map((e) => `${e.degree} in ${e.field}`).join("\n")}
Projects: ${resume.projects.map((p) => p.name).join(", ")}
Certifications: ${resume.certifications.map((c) => c.name).join(", ")}
Achievements: ${resume.achievements.join("; ")}

Generate 3 versions of a professional summary:
1. One-line summary (under 30 words)
2. Brief summary (2-3 sentences)
3. Detailed summary (4-5 sentences)

Return as JSON:
{
  "oneLine": "<one line summary>",
  "brief": "<brief 2-3 sentence summary>",
  "detailed": "<detailed 4-5 sentence summary>"
}

Return ONLY the JSON object, no other text.`
}

export function grammarCheckPrompt(resume: ResumeData): string {
  return `You are an expert English grammar and writing editor. Review the following resume text for grammar, spelling, punctuation, and style issues.

RESUME TEXT:
${resume.rawText}

Provide a grammar check report as a JSON object:
{
  "overallGrammarScore": <0-100>,
  "issues": [
    {
      "type": "grammar|spelling|punctuation|style|clarity",
      "original": "<original text>",
      "suggestion": "<corrected text>",
      "explanation": "<why this change>",
      "severity": "low|medium|high",
      "line": <approximate line number>
    }
  ],
  "summary": "<overall writing quality assessment>"
}

Return ONLY the JSON object, no other text.`
}
