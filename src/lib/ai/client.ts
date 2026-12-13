import OpenAI from "openai"
import type {
  ResumeData,
  JobMatch,
  CoverLetter,
  CoverLetterType,
  InterviewQuestion,
  SkillGap,
  ATSScore,
  AIAnalysis,
  ScoreCategory,
} from "@/types"
import { generateId } from "@/lib/utils"
import {
  resumeAnalysisPrompt,
  coverLetterPrompt,
  interviewQuestionsPrompt,
  skillGapPrompt,
  grammarCheckPrompt,
} from "./prompts"

let openai: OpenAI | null = null

function getClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) return null
  if (!openai) {
    openai = new OpenAI({ apiKey })
  }
  return openai
}

async function callAI(
  prompt: string,
  options?: { temperature?: number; maxTokens?: number }
): Promise<string> {
  const client = getClient()
  if (!client) {
    throw new Error("NO_API_KEY")
  }

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 4096,
    })

    return response.choices[0]?.message?.content ?? ""
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`AI API Error: ${error.message}`)
    }
    throw new Error("Unknown AI API error")
  }
}

async function callAIStream(
  prompt: string,
  options?: { temperature?: number; maxTokens?: number }
): Promise<ReadableStream<string>> {
  const client = getClient()
  if (!client) {
    throw new Error("NO_API_KEY")
  }

  const response = await client.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 4096,
    stream: true,
  })

  const encoder = new TextEncoder()
  const stream = new ReadableStream<string>({
    async start(controller) {
      try {
        for await (const chunk of response) {
          const content = chunk.choices[0]?.delta?.content
          if (content) {
            controller.enqueue(content)
          }
        }
        controller.close()
      } catch (error) {
        controller.error(error)
      }
    },
  })

  return stream
}

function parseJSON<T>(text: string): T {
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
  return JSON.parse(cleaned) as T
}

function isDemoMode(): boolean {
  return !process.env.OPENAI_API_KEY
}

// ─── Resume Analysis ────────────────────────────────────────────────────────

function getMockResumeAnalysis(resume: ResumeData): ATSScore {
  const hasSkills = resume.skills.length > 0 && resume.skills.some((s) => s.skills.length > 0)
  const hasExperience = resume.experience.length > 0
  const hasEducation = resume.education.length > 0
  const hasProjects = resume.projects.length > 0
  const hasCertifications = resume.certifications.length > 0
  const hasContact =
    resume.personalInfo.email && resume.personalInfo.phone
      ? 1
      : 0
  const hasLinkedin = resume.personalInfo.linkedin ? 1 : 0
  const hasGithub = resume.personalInfo.github ? 1 : 0
  const hasSummary = resume.personalInfo.summary.length > 20 ? 1 : 0

  const formatScore = hasContact * 30 + hasLinkedin * 20 + hasGithub * 15 + hasSummary * 20 + (resume.personalInfo.portfolio ? 15 : 0)
  const contactScore = hasContact * 50 + hasLinkedin * 25 + hasGithub * 25
  const skillsScore = hasSkills ? Math.min(95, 40 + resume.skills.reduce((acc, s) => acc + s.skills.length * 5, 0)) : 20
  const experienceScore = hasExperience ? Math.min(95, 30 + resume.experience.length * 15) : 15
  const educationScore = hasEducation ? Math.min(95, 40 + resume.education.length * 20) : 15
  const projectScore = hasProjects ? Math.min(95, 30 + resume.projects.length * 15) : 10
  const certificationScore = hasCertifications ? Math.min(95, 40 + resume.certifications.length * 20) : 20

  const categories: ScoreCategory[] = [
    { name: "Format & Structure", score: Math.min(100, formatScore + 30), weight: 10, feedback: formatScore >= 70 ? "Good structure with standard sections." : "Consider adding missing sections for better structure." },
    { name: "Contact Information", score: Math.min(100, contactScore), weight: 8, feedback: contactScore >= 75 ? "Contact info is complete." : "Add LinkedIn and GitHub for better connectivity." },
    { name: "Skills Presentation", score: skillsScore, weight: 15, feedback: skillsScore >= 70 ? "Skills are well-presented." : "Consider expanding your skills section." },
    { name: "Experience Quality", score: experienceScore, weight: 18, feedback: experienceScore >= 70 ? "Strong experience section." : "Add quantifiable achievements to experience." },
    { name: "Education", score: educationScore, weight: 10, feedback: educationScore >= 70 ? "Education is well-documented." : "Add GPA and relevant coursework." },
    { name: "Projects", score: projectScore, weight: 12, feedback: projectScore >= 70 ? "Good project showcase." : "Add more projects with detailed descriptions." },
    { name: "Certifications", score: certificationScore, weight: 7, feedback: certificationScore >= 70 ? "Certifications add credibility." : "Consider obtaining relevant certifications." },
    { name: "Grammar & Language", score: 78, weight: 5, feedback: "Writing is generally clear with minor improvements possible." },
    { name: "Action Verbs Usage", score: hasExperience ? 72 : 30, weight: 5, feedback: hasExperience ? "Good use of action verbs." : "Use strong action verbs in descriptions." },
    { name: "Achievement Impact", score: resume.achievements.length > 0 ? Math.min(95, 40 + resume.achievements.length * 10) : 25, weight: 10, feedback: resume.achievements.length > 0 ? "Achievements are impactful." : "Add specific achievements with metrics." },
  ]

  const overall = Math.round(
    categories.reduce((acc, c) => acc + c.score * (c.weight / 100), 0)
  )

  return {
    overall,
    categories,
    missingKeywords: ["leadership", "cross-functional", "stakeholder management"],
    missingSkills: hasSkills
      ? []
      : ["programming", "data analysis"],
    suggestions: [
      "Add quantifiable achievements (numbers, percentages, metrics)",
      "Tailor your resume keywords to match the job description",
      "Ensure consistent formatting throughout",
    ],
    aiAnalysis: {
      professionalSummary: `${resume.personalInfo.name || "The candidate"} has a ${overall >= 70 ? "strong" : "developing"} professional background${hasExperience ? " with relevant work experience" : ""}.`,
      strengths: [
        hasSkills ? "Well-documented skill set" : "Clear personal info",
        hasProjects ? "Strong project portfolio" : "Basic resume structure in place",
      ],
      weaknesses: [
        !hasExperience ? "Limited work experience" : "Could use more metrics",
        !hasCertifications ? "No certifications listed" : "Minor formatting improvements needed",
      ],
      grammarSuggestions: ["Use more quantifiable achievements", "Maintain consistent tense throughout"],
      formattingSuggestions: ["Use consistent bullet point style", "Ensure proper section headers"],
      achievementSuggestions: ["Add specific metrics and KPIs to achievements"],
      projectSuggestions: ["Include live demo and GitHub links for projects"],
      certificationSuggestions: hasCertifications ? [] : ["Consider AWS, Google Cloud, or Azure certifications"],
      internshipSuggestions: hasExperience ? [] : ["Add internship or volunteer experience"],
      salaryEstimate: "$60,000 - $120,000",
      interviewReadinessScore: Math.min(95, overall + 5),
      hiringProbability: Math.min(95, Math.max(10, overall - 10)),
      resumeRanking: `Top ${100 - overall}% of resumes`,
      recruiterImpression: overall >= 75
        ? "A solid candidate with a well-structured resume."
        : "A candidate with potential who could improve their resume.",
      resumeQuality: overall,
    },
  }
}

export async function analyzeResume(resume: ResumeData): Promise<ATSScore> {
  const { analyzeResume: runAnalysis } = await import("@/lib/ats")
  return runAnalysis(resume)
}

// ─── Job Matching ───────────────────────────────────────────────────────────

function getMockJobMatch(resume: ResumeData, jobDescription: string): JobMatch {
  const resumeSkills = resume.skills.flatMap((s) => s.skills.map((sk) => sk.name.toLowerCase()))
  const jobKeywords = jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3)
  const uniqueJobKeywords = [...new Set(jobKeywords)]

  const matched = resumeSkills.filter((s) =>
    uniqueJobKeywords.some((k) => k.includes(s) || s.includes(k))
  )
  const missing = uniqueJobKeywords.filter(
    (k) => !resumeSkills.some((s) => k.includes(s) || s.includes(k))
  )

  const matchPercentage = uniqueJobKeywords.length > 0
    ? Math.min(95, Math.round((matched.length / Math.max(uniqueJobKeywords.length, 1)) * 100) + 20)
    : 50

  return {
    matchPercentage,
    missingKeywords: missing.slice(0, 10),
    missingSkills: missing.slice(0, 5),
    keywordDensity: uniqueJobKeywords.slice(0, 15).map((k) => ({
      keyword: k,
      count: jobDescription.toLowerCase().split(k).length - 1,
      importance: (k.length > 6 ? "high" : k.length > 4 ? "medium" : "low") as "high" | "medium" | "low",
    })),
    suggestions: [
      "Mirror keywords from the job description in your resume",
      "Highlight relevant project experience matching the role",
      "Quantify your achievements to stand out",
    ],
    improvementPlan: [
      "Add missing technical skills to your skills section",
      "Rewrite experience bullets to align with job requirements",
      "Include relevant projects that demonstrate required competencies",
    ],
    atsCompatibility: Math.min(95, matchPercentage + 15),
    interviewProbability: Math.min(95, Math.max(15, matchPercentage - 5)),
  }
}

export async function matchJobDescription(
  resume: ResumeData,
  jobDescription: string
): Promise<JobMatch> {
  const { matchJobDescription: runMatch } = await import("@/lib/ats")
  return runMatch(resume, jobDescription)
}

// ─── Cover Letter Generation ────────────────────────────────────────────────

function getMockCoverLetter(
  resume: ResumeData,
  jobTitle: string,
  company: string,
  type: CoverLetterType
): CoverLetter {
  const name = resume.personalInfo.name || "Applicant"
  const skills = resume.skills.flatMap((s) => s.skills.map((sk) => sk.name))
  const topSkills = skills.slice(0, 5).join(", ") || "various technologies"
  const experience = resume.experience[0]

  const greetings: Record<CoverLetterType, string> = {
    professional: `Dear Hiring Manager,\n\nI am writing to express my strong interest in the ${jobTitle} position at ${company}.`,
    internship: `Dear ${company} Recruitment Team,\n\nI am excited to apply for the ${jobTitle} internship at ${company}.`,
    sde: `Dear Engineering Team,\n\nI am enthusiastic about the ${jobTitle} opportunity at ${company}.`,
    "ai-engineer": `Dear AI/ML Team,\n\nI am thrilled to apply for the ${jobTitle} role at ${company}.`,
    "data-scientist": `Dear Data Team,\n\nI am writing to express my interest in the ${jobTitle} position at ${company}.`,
  }

  const bodies: Record<CoverLetterType, string> = {
    professional: `With my background in ${topSkills}${experience ? ` and my experience as ${experience.position} at ${experience.company}` : ""}, I am confident in my ability to contribute meaningfully to your team. My track record of delivering results and collaborating across functions makes me an ideal fit for this role.`,
    internship: `As a dedicated learner with strong foundations in ${topSkills}, I am eager to bring my academic knowledge and project experience to a real-world setting. I am confident that my passion for learning and problem-solving will make me a valuable addition to your team.`,
    sde: `My proficiency in ${topSkills} combined with my experience building scalable applications positions me well for this role. I am passionate about writing clean, maintainable code and contributing to robust software systems.`,
    "ai-engineer": `My expertise in ${topSkills} and my experience with machine learning projects have prepared me well for this AI engineering role. I am passionate about pushing the boundaries of what is possible with artificial intelligence.`,
    "data-scientist": `My skills in ${topSkills} and my analytical mindset make me well-suited for this data science role. I am driven by the power of data to uncover insights and drive business decisions.`,
  }

  return {
    id: generateId(),
    type,
    content: `${greetings[type]}\n\n${bodies[type]}\n\nI am excited about the opportunity to contribute to ${company}'s mission and would welcome the chance to discuss how my skills align with your needs. Thank you for considering my application.\n\nBest regards,\n${name}`,
    jobTitle,
    company,
    createdAt: new Date().toISOString(),
  }
}

export async function generateCoverLetter(
  resume: ResumeData,
  jobTitle: string,
  company: string,
  jobDescription: string,
  type: CoverLetterType
): Promise<CoverLetter> {
  if (isDemoMode()) {
    return getMockCoverLetter(resume, jobTitle, company, type)
  }

  const prompt = coverLetterPrompt(resume, jobTitle, company, jobDescription, type)
  const response = await callAI(prompt, { temperature: 0.8, maxTokens: 2048 })

  return {
    id: generateId(),
    type,
    content: response.trim(),
    jobTitle,
    company,
    createdAt: new Date().toISOString(),
  }
}

// ─── Interview Questions ────────────────────────────────────────────────────

function getMockInterviewQuestions(
  resume: ResumeData,
  category: InterviewQuestion["category"],
  requestedCount: number = 8
): InterviewQuestion[] {
  const skills = resume.skills.flatMap((s) => s.skills.map((sk) => sk.name))
  const topSkill = skills[0] || "your field"
  const experience = resume.experience[0]
  const company = experience?.company || "your previous company"

  const questionsByCategory: Record<InterviewQuestion["category"], InterviewQuestion[]> = {
    technical: [
      { id: generateId(), category: "technical", question: `Explain the core principles of ${topSkill} and how you have used it in your projects.`, answer: `Start with fundamental concepts, then describe a specific project where you applied ${topSkill}. Highlight challenges faced and how you overcame them.`, difficulty: "medium", tips: ["Use specific examples", "Explain trade-offs", "Mention best practices"] },
      { id: generateId(), category: "technical", question: "How do you approach debugging a complex issue in production?", answer: "Describe a systematic approach: reproduce the issue, check logs, isolate the problem, create a fix, and test. Mention tools you use.", difficulty: "medium", tips: ["Stay calm and methodical", "Mention monitoring tools", "Discuss rollback strategies"] },
      { id: generateId(), category: "technical", question: "What is the difference between REST and GraphQL? When would you use each?", answer: "REST uses fixed endpoints while GraphQL uses a single endpoint with queries. REST is better for simple APIs, GraphQL for complex data requirements.", difficulty: "easy", tips: ["Mention real use cases", "Discuss performance trade-offs"] },
      { id: generateId(), category: "technical", question: `Describe a time you optimized code performance. What was the approach?`, answer: `Explain profiling, identifying bottlenecks, choosing the right optimization strategy, and measuring results.`, difficulty: "hard", tips: ["Quantify improvements", "Mention profiling tools"] },
      { id: generateId(), category: "technical", question: "Explain database indexing and when you would use it.", answer: "Indexing improves read performance by creating data structures that allow faster lookups. Use on frequently queried columns.", difficulty: "medium", tips: ["Discuss B-trees", "Mention write trade-offs"] },
      { id: generateId(), category: "technical", question: "How do you ensure code quality in your team?", answer: "Discuss code reviews, automated testing, CI/CD pipelines, linting, and documentation.", difficulty: "easy", tips: ["Mention specific tools", "Discuss team processes"] },
      { id: generateId(), category: "technical", question: "What design patterns do you commonly use?", answer: "Discuss Singleton, Factory, Observer, Strategy patterns with real project examples.", difficulty: "medium", tips: ["Use real examples", "Discuss when NOT to use patterns"] },
      { id: generateId(), category: "technical", question: "How would you design a scalable system for millions of users?", answer: "Discuss load balancing, caching, microservices, database sharding, CDN, and monitoring.", difficulty: "hard", tips: ["Think about trade-offs", "Mention specific technologies"] },
      { id: generateId(), category: "technical", question: "What is the CAP theorem and why is it important?", difficulty: "hard", answer: "CAP theorem states distributed systems can provide at most two of: Consistency, Availability, Partition Tolerance. Choose between CP and AP based on requirements.", tips: ["Explain with real system examples", "Discuss trade-offs"] },
      { id: generateId(), category: "technical", question: "How does a CDN work and why is it important?", difficulty: "medium", answer: "CDNs cache static content at edge locations worldwide, reducing latency and server load. Critical for global applications.", tips: ["Mention specific CDN providers", "Discuss cache invalidation"] },
      { id: generateId(), category: "technical", question: "Explain microservices vs monolith architecture.", difficulty: "medium", answer: "Microservices: independent scaling, tech diversity, team autonomy. Monolith: simpler deployment, easier debugging. Choose based on team size and complexity.", tips: ["Give real examples", "Discuss migration strategies"] },
      { id: generateId(), category: "technical", question: "How do you handle distributed transactions?", difficulty: "hard", answer: "Use Saga pattern, two-phase commit, or eventual consistency with compensating transactions. Sagas preferred for microservices.", tips: ["Discuss real-world scenarios", "Mention trade-offs"] },
    ],
    hr: [
      { id: generateId(), category: "hr", question: "Tell me about yourself.", answer: "Provide a concise professional summary: current role, key experience, achievements, and what you are looking for next.", difficulty: "easy", tips: ["Keep it under 2 minutes", "Focus on professional experience", "End with career goals"] },
      { id: generateId(), category: "hr", question: "Why do you want to work at this company?", answer: "Research the company's mission, values, products, and culture. Connect your goals with theirs.", difficulty: "easy", tips: ["Be specific", "Mention recent projects", "Show genuine interest"] },
      { id: generateId(), category: "hr", question: "Where do you see yourself in 5 years?", answer: "Show ambition aligned with the company's growth path. Mention leadership and skill development goals.", difficulty: "medium", tips: ["Be realistic", "Align with company growth", "Show commitment"] },
      { id: generateId(), category: "hr", question: "What are your salary expectations?", answer: "Research market rates for the role and location. Give a range based on your experience level.", difficulty: "medium", tips: ["Do market research", "Give a range", "Be flexible"] },
      { id: generateId(), category: "hr", question: "What is your greatest weakness?", answer: "Choose a real but non-critical weakness and describe how you are actively working to improve it.", difficulty: "medium", tips: ["Be genuine", "Show growth mindset", "Don't use cliches"] },
      { id: generateId(), category: "hr", question: "How do you handle stress and pressure?", answer: "Describe specific strategies: prioritization, taking breaks, breaking tasks into smaller chunks.", difficulty: "easy", tips: ["Give examples", "Mention work-life balance"] },
      { id: generateId(), category: "hr", question: "What motivates you at work?", answer: "Talk about challenging problems, impact on users, learning opportunities, and team collaboration.", difficulty: "easy", tips: ["Be authentic", "Connect to role"] },
      { id: generateId(), category: "hr", question: "Do you have any questions for us?", answer: "Ask about team structure, growth opportunities, tech stack decisions, and company culture.", difficulty: "easy", tips: ["Always have questions", "Show genuine curiosity"] },
      { id: generateId(), category: "hr", question: "Why should we hire you?", difficulty: "medium", answer: "Highlight unique combination of skills, domain knowledge, cultural alignment. Give concrete achievements with metrics.", tips: ["Research the company", "Connect strengths to their needs"] },
      { id: generateId(), category: "hr", question: "How do you handle constructive criticism?", difficulty: "easy", answer: "Show growth mindset: thank the person, reflect on feedback, create action plan, follow up with improvements.", tips: ["Give a specific example", "Show improvement"] },
    ],
    behavioral: [
      { id: generateId(), category: "behavioral", question: "Tell me about a time you led a team through a difficult project.", answer: "Use STAR method: describe the situation, your specific task, the actions you took, and the measurable result.", difficulty: "hard", tips: ["Use STAR method", "Quantify results", "Highlight leadership"] },
      { id: generateId(), category: "behavioral", question: "Describe a situation where you had a conflict with a teammate. How did you resolve it?", answer: "Focus on active listening, finding common ground, and reaching a professional resolution.", difficulty: "medium", tips: ["Stay professional", "Show empathy", "Focus on resolution"] },
      { id: generateId(), category: "behavioral", question: "Tell me about a time you failed. What did you learn?", answer: "Be honest about the failure, focus on lessons learned, and describe how you applied those lessons.", difficulty: "medium", tips: ["Be genuine", "Focus on learning", "Show growth"] },
      { id: generateId(), category: "behavioral", question: "Give an example of a time you went above and beyond.", answer: "Describe a specific instance where you exceeded expectations and the positive impact it had.", difficulty: "medium", tips: ["Be specific", "Quantify impact"] },
      { id: generateId(), category: "behavioral", question: "How do you handle tight deadlines?", answer: "Describe prioritization, communication, and execution strategies.", difficulty: "medium", tips: ["Give examples", "Mention tools"] },
      { id: generateId(), category: "behavioral", question: "Tell me about a time you had to learn something quickly.", answer: "Describe the learning process, resources used, and how you applied the knowledge.", difficulty: "easy", tips: ["Show adaptability", "Mention resources"] },
      { id: generateId(), category: "behavioral", question: "Describe a time you received critical feedback.", answer: "Show openness to feedback, how you processed it, and the improvements you made.", difficulty: "medium", tips: ["Be humble", "Show growth"] },
      { id: generateId(), category: "behavioral", question: "Tell me about a decision you made that you later regretted.", answer: "Be honest, explain the context, what went wrong, and what you learned.", difficulty: "hard", tips: ["Be genuine", "Focus on lessons"] },
      { id: generateId(), category: "behavioral", question: "Tell me about a time you had to adapt to major change.", difficulty: "medium", answer: "Describe the change, your initial reaction, steps taken to adapt, and positive outcome.", tips: ["Show flexibility", "Highlight learning"] },
      { id: generateId(), category: "behavioral", question: "Give an example of when you showed initiative.", difficulty: "easy", answer: "Describe a situation where you identified an opportunity and took action without being asked.", tips: ["Be specific", "Show proactivity"] },
    ],
    coding: [
      { id: generateId(), category: "coding", question: "Given an array of integers, find two numbers that add up to a target sum.", answer: "Use a hash map to store seen numbers. For each number, check if (target - number) exists in the map. O(n) time, O(n) space.", difficulty: "medium", tips: ["Think about edge cases", "Discuss time complexity", "Start with brute force then optimize"] },
      { id: generateId(), category: "coding", question: "Reverse a linked list iteratively and recursively.", answer: "Iterative: use three pointers (prev, current, next). Recursive: base case is null, recurse on next then reverse the link.", difficulty: "easy", tips: ["Draw it out", "Discuss both approaches"] },
      { id: generateId(), category: "coding", question: "Implement a function to check if a binary tree is balanced.", answer: "Use DFS to check height difference of left and right subtrees at each node. A tree is balanced if height difference is at most 1.", difficulty: "medium", tips: ["Think about recursion", "Discuss O(n) solution"] },
      { id: generateId(), category: "coding", question: "Find the longest common subsequence of two strings.", answer: "Use dynamic programming. Create a 2D table where dp[i][j] represents the LCS length of first i and j characters.", difficulty: "hard", tips: ["Start with brute force", "Build DP table", "Trace through example"] },
      { id: generateId(), category: "coding", question: "Design an LRU Cache.", answer: "Use a hash map combined with a doubly linked list for O(1) get and put operations.", difficulty: "hard", tips: ["Discuss data structures", "Explain eviction policy"] },
      { id: generateId(), category: "coding", question: "Write a function to flatten a nested array.", answer: "Use recursion: for each element, if it's an array, recurse; otherwise, push to result.", difficulty: "easy", tips: ["Handle edge cases", "Discuss iterative approach too"] },
      { id: generateId(), category: "coding", question: "Implement a thread-safe singleton pattern.", answer: "Use double-checked locking with volatile keyword, or static inner class pattern in Java.", difficulty: "medium", tips: ["Discuss thread safety", "Mention alternatives"] },
      { id: generateId(), category: "coding", question: "Find all anagram substrings in a string.", answer: "Use sliding window with frequency count. Compare frequency maps of pattern and current window.", difficulty: "medium", tips: ["Use frequency array", "Discuss optimization"] },
      { id: generateId(), category: "coding", question: "Find the maximum subarray sum (Kadane's Algorithm).", difficulty: "easy", answer: "Track current sum and max sum. If current sum becomes negative, reset to 0. O(n) time, O(1) space.", tips: ["Start with brute force O(n\u00B2)", "Discuss variations"] },
      { id: generateId(), category: "coding", question: "Implement a basic calculator that evaluates arithmetic expressions.", difficulty: "hard", answer: "Use stack-based approach: handle multiplication/division immediately, push addition/subtraction values. O(n) time.", tips: ["Handle operator precedence", "Consider parentheses"] },
    ],
    "resume-based": [
      { id: generateId(), category: "resume-based", question: `Tell me more about your experience at ${company}. What was your biggest achievement there?`, answer: `Discuss your role, key projects, measurable impact, and skills developed at ${company}.`, difficulty: "medium", tips: ["Use metrics", "Highlight impact", "Show growth"] },
      { id: generateId(), category: "resume-based", question: `I see you have experience with ${topSkill}. Can you walk me through a project where you used it extensively?`, answer: "Describe the project context, your specific contributions, technical challenges, and outcomes.", difficulty: "medium", tips: ["Be specific", "Show depth", "Discuss trade-offs"] },
      { id: generateId(), category: "resume-based", question: "Your resume mentions several projects. Which one are you most proud of and why?", answer: "Choose the most impactful project and explain the technical complexity, your role, and the results.", difficulty: "easy", tips: ["Pick a challenging project", "Quantify results"] },
      { id: generateId(), category: "resume-based", question: "How did you handle the transition between your roles?", answer: "Discuss learning curve, adaptation strategies, and skills transferred between roles.", difficulty: "medium", tips: ["Show adaptability", "Highlight transferable skills"] },
      { id: generateId(), category: "resume-based", question: `What technical challenges did you face in your ${resume.experience[0]?.position || "most recent role"}?`, answer: "Describe specific technical problems, your problem-solving approach, and the solutions implemented.", difficulty: "medium", tips: ["Be specific", "Show problem-solving skills"] },
      { id: generateId(), category: "resume-based", question: "I notice you have a gap in your resume. Can you explain that period?", answer: "Be honest and professional. Explain what you did during that time (learning, personal projects, travel, etc.).", difficulty: "medium", tips: ["Be honest", "Show productive use of time"] },
      { id: generateId(), category: "resume-based", question: `Your resume lists ${skills.slice(0, 3).join(", ")} as key skills. How would you rate yourself in each?`, answer: "Be honest about proficiency levels. Give examples of projects demonstrating each skill.", difficulty: "easy", tips: ["Be honest", "Give examples"] },
      { id: generateId(), category: "resume-based", question: "What can you bring to our team that other candidates cannot?", answer: "Highlight unique combinations of skills, experiences, and perspectives from your background.", difficulty: "hard", tips: ["Be unique", "Show value", "Connect to role"] },
    ],
  }

  const baseQuestions = questionsByCategory[category] || []
  if (baseQuestions.length >= requestedCount) return baseQuestions.slice(0, requestedCount)
  return baseQuestions
}

export async function generateInterviewQuestions(
  resume: ResumeData,
  category: InterviewQuestion["category"],
  jobDescription?: string,
  requestedCount: number = 10
): Promise<InterviewQuestion[]> {
  if (isDemoMode()) {
    return getMockInterviewQuestions(resume, category, requestedCount)
  }

  const prompt = interviewQuestionsPrompt(resume, category, jobDescription)
  const response = await callAI(prompt, { temperature: 0.7, maxTokens: 3000 })
  const parsed = parseJSON<InterviewQuestion[]>(response)
  const questions = parsed.map((q) => ({ ...q, id: generateId() }))
  return questions.slice(0, requestedCount)
}

// ─── Skill Gap Analysis ─────────────────────────────────────────────────────

function getMockSkillGap(resume: ResumeData, targetRole: string): SkillGap {
  const currentSkills = resume.skills.flatMap((s) => s.skills.map((sk) => sk.name.toLowerCase()))

  const roleSkills: Record<string, string[]> = {
    "frontend developer": ["React", "TypeScript", "Next.js", "CSS", "HTML", "JavaScript", "Git", "REST APIs", "Testing", "Performance Optimization"],
    "backend developer": ["Node.js", "Python", "SQL", "REST APIs", "Docker", "AWS", "Git", "PostgreSQL", "Redis", "Microservices"],
    "full stack developer": ["React", "Node.js", "TypeScript", "SQL", "REST APIs", "Docker", "AWS", "Git", "MongoDB", "Next.js"],
    "data scientist": ["Python", "R", "Machine Learning", "TensorFlow", "SQL", "Pandas", "NumPy", "Statistics", "Data Visualization", "Deep Learning"],
    "ai engineer": ["Python", "TensorFlow", "PyTorch", "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "MLOps", "Docker", "Kubernetes"],
    "devops engineer": ["Docker", "Kubernetes", "AWS", "Terraform", "CI/CD", "Linux", "Ansible", "Prometheus", "Grafana", "Shell Scripting"],
    "mobile developer": ["React Native", "Swift", "Kotlin", "Flutter", "TypeScript", "Firebase", "REST APIs", "Git", "UI/UX", "Testing"],
    "software development engineer": ["Data Structures", "Algorithms", "System Design", "Python", "Java", "SQL", "Git", "OOP", "Design Patterns", "Cloud Services"],
  }

  const normalizedRole = targetRole.toLowerCase()
  const requiredSkills =
    Object.entries(roleSkills).find(([key]) => normalizedRole.includes(key))?.[1] ||
    roleSkills["full stack developer"]

  const missing = requiredSkills.filter((s) =>
    !currentSkills.some((cs) => cs.includes(s.toLowerCase()) || s.toLowerCase().includes(cs))
  )

  return {
    missingSkills: missing,
    roadmap: missing.slice(0, 4).map((skill) => ({
      skill,
      level: "intermediate",
      duration: "2-4 weeks",
      steps: [
        `Learn ${skill} fundamentals through official documentation`,
        `Complete 2-3 hands-on projects using ${skill}`,
        `Practice with real-world scenarios and edge cases`,
        `Build a portfolio project demonstrating ${skill} proficiency`,
      ],
    })),
    courses: missing.slice(0, 4).map((skill) => ({
      title: `Complete ${skill} Masterclass`,
      platform: "Coursera",
      url: `https://www.coursera.org/search?query=${encodeURIComponent(skill)}`,
      rating: 4.5,
      duration: "4-6 weeks",
    })),
    certifications: missing.slice(0, 3).map((skill) => ({
      name: `${skill} Professional Certificate`,
      issuer: "Professional Certification Body",
      url: `https://www.coursera.org/professional-certificates`,
      difficulty: "medium",
    })),
    projects: missing.slice(0, 3).map((skill) => ({
      title: `Build a ${skill} Portfolio Project`,
      description: `Create a project that demonstrates proficiency in ${skill} with real-world use cases.`,
      technologies: [skill, "Git"],
      difficulty: "medium",
    })),
    youtubeResources: missing.slice(0, 3).map((skill) => ({
      title: `${skill} Full Course for Beginners`,
      channel: "freeCodeCamp",
      url: "https://www.youtube.com/@freecodecamp",
      duration: "2-4 hours",
    })),
    githubRepos: missing.slice(0, 3).map((skill) => ({
      name: `awesome-${skill.toLowerCase().replace(/\s+/g, "-")}`,
      url: "https://github.com/topics",
      stars: 5000,
      description: `Curated list of ${skill} resources, libraries, and tools.`,
    })),
    leetcodeProblems: missing.slice(0, 3).map((skill) => ({
      title: `${skill} Practice Problems`,
      difficulty: "Medium",
      url: "https://leetcode.com",
      topic: skill,
    })),
  }
}

export async function analyzeSkillGap(
  resume: ResumeData,
  targetRole: string
): Promise<SkillGap> {
  if (isDemoMode()) {
    return getMockSkillGap(resume, targetRole)
  }

  const prompt = skillGapPrompt(resume, targetRole)
  const response = await callAI(prompt, { temperature: 0.5, maxTokens: 4096 })
  return parseJSON<SkillGap>(response)
}

// ─── Grammar Check ──────────────────────────────────────────────────────────

function getMockGrammarCheck(resume: ResumeData) {
  return {
    overallGrammarScore: 82,
    issues: [
      {
        type: "style" as const,
        original: "Responsible for managing a team",
        suggestion: "Led and managed a cross-functional team of 8 engineers",
        explanation: "Use strong action verbs instead of passive voice",
        severity: "medium" as const,
        line: 5,
      },
      {
        type: "grammar" as const,
        original: "I has experience in",
        suggestion: "I have experience in",
        explanation: "Subject-verb agreement error",
        severity: "high" as const,
        line: 12,
      },
      {
        type: "clarity" as const,
        original: "Worked on various projects",
        suggestion: "Delivered 5 production projects resulting in 20% revenue increase",
        explanation: "Be more specific with quantifiable achievements",
        severity: "medium" as const,
        line: 18,
      },
    ],
    summary: "The resume is generally well-written with good structure. Consider using more action verbs, adding quantifiable metrics, and eliminating passive voice for stronger impact.",
  }
}

export async function checkGrammar(resume: ResumeData) {
  if (isDemoMode()) {
    return getMockGrammarCheck(resume)
  }

  const prompt = grammarCheckPrompt(resume)
  const response = await callAI(prompt, { temperature: 0.2, maxTokens: 3000 })
  return parseJSON<{
    overallGrammarScore: number
    issues: Array<{
      type: "grammar" | "spelling" | "punctuation" | "style" | "clarity"
      original: string
      suggestion: string
      explanation: string
      severity: "low" | "medium" | "high"
      line: number
    }>
    summary: string
  }>(response)
}

// ─── Streaming Analysis ─────────────────────────────────────────────────────

export async function analyzeResumeStream(
  resume: ResumeData
): Promise<ReadableStream<string>> {
  if (isDemoMode()) {
    const mock = getMockResumeAnalysis(resume)
    const text = JSON.stringify(mock)
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        const chunkSize = 50
        let i = 0
        const interval = setInterval(() => {
          if (i < text.length) {
            controller.enqueue(text.slice(i, i + chunkSize))
            i += chunkSize
          } else {
            clearInterval(interval)
            controller.close()
          }
        }, 20)
      },
    })
    return stream
  }

  const prompt = resumeAnalysisPrompt(resume)
  return callAIStream(prompt, { temperature: 0.3, maxTokens: 4096 })
}
