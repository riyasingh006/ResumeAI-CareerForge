import { parseResume } from "../src/lib/parsers/resume-parser.ts"
import { analyzeResume } from "../src/lib/ats/index.ts"

let passCount = 0
let failCount = 0
const failures: string[] = []

function assert(condition: boolean, name: string, detail = "") {
  if (condition) {
    passCount++
    console.log(`  PASS  ${name}`)
  } else {
    failCount++
    failures.push(name)
    console.log(`  FAIL  ${name}${detail ? `\n        ${detail}` : ""}`)
  }
}

function has(skills: { name: string }[] | undefined, name: string): boolean {
  return !!skills?.some((s) => s.name.toLowerCase() === name.toLowerCase())
}

function experienceLine(resume: string): ReturnType<typeof parseResume>["experience"][number] | undefined {
  return parseResume(resume).experience[0]
}

console.log("=== Resume Parser Accuracy Tests ===")

console.log("\n[1] Single-column resume — contact, summary, experience, education, skills")
{
  const resume = parseResume(`Alex Morgan
alex.morgan@email.com
(555) 123-4567
San Francisco, CA

SUMMARY
Backend engineer with 6 years of experience in Python and PostgreSQL.

WORK EXPERIENCE
Senior Backend Engineer
CloudScale Inc.
Mar 2021 - Present
• Led migrations to microservices.

EDUCATION
Bachelor of Science in Computer Science
University of Texas
2012 - 2016

SKILLS
Python, Go, PostgreSQL, Docker
`)
  assert(resume.personalInfo.name === "Alex Morgan", "name extracted", `got "${resume.personalInfo.name}"`)
  assert(resume.personalInfo.email === "alex.morgan@email.com", "email extracted")
  assert(resume.personalInfo.phone === "(555) 123-4567", "phone extracted", `got "${resume.personalInfo.phone}"`)
  assert(resume.personalInfo.location === "San Francisco, CA", "location extracted", `got "${resume.personalInfo.location}"`)
  assert(resume.personalInfo.summary.includes("Backend engineer"), "summary extracted")
  assert(resume.experience.length === 1, "one experience entry")
  const exp = resume.experience[0]
  assert(exp.position === "Senior Backend Engineer", "experience position", `got "${exp.position}"`)
  assert(exp.company === "CloudScale Inc.", "experience company", `got "${exp.company}"`)
  assert(exp.startDate === "Mar 2021", "experience start date", `got "${exp.startDate}"`)
  assert(exp.endDate === "Present", "experience end date", `got "${exp.endDate}"`)
  assert(exp.current === true, "experience current flag")
  assert(resume.education.length === 1, "one education entry")
  const edu = resume.education[0]
  assert(edu.degree.toLowerCase().includes("bachelor"), "education degree", `got "${edu.degree}"`)
  assert(edu.institution === "University of Texas", "education institution", `got "${edu.institution}"`)
  assert(edu.startDate === "2012" && edu.endDate === "2016", "education dates", `got ${edu.startDate}-${edu.endDate}`)
  assert(has(resume.skills.flatMap((c) => c.skills), "Python"), "skill Python")
  assert(has(resume.skills.flatMap((c) => c.skills), "Go"), "skill Go")
  assert(has(resume.skills.flatMap((c) => c.skills), "PostgreSQL"), "skill PostgreSQL")
  assert(has(resume.skills.flatMap((c) => c.skills), "Docker"), "skill Docker")
}

console.log("\n[2] Two-column resume — columns kept separate, reading order preserved")
{
  const resume = parseResume(`Kara Lee
kara@email.com | +1 555 000 1234

SKILLS\tPython, SQL, Docker
\tJava\tGo\tReact

EXPERIENCE
Analyst\tData Corp\t2021 - 2024
• Analyzed user data.
`)
  const names = resume.skills.flatMap((c) => c.skills).map((s) => s.name.toLowerCase())
  for (const skill of ["python", "sql", "docker", "java", "go", "react"]) {
    assert(names.includes(skill), `two-column skill ${skill}`, `names=${names.join(", ")}`)
  }
  assert(resume.experience.length === 1, "two-column one experience entry")
  const exp = resume.experience[0]
  assert(exp.position === "Analyst", "two-column position", `got "${exp.position}"`)
  assert(exp.company === "Data Corp", "two-column company", `got "${exp.company}"`)
  assert(exp.startDate === "2021" && exp.endDate === "2024", "two-column dates", `got ${exp.startDate}-${exp.endDate}`)
  assert(!exp.description.toLowerCase().includes("python"), "columns not merged into description")
  assert(!JSON.stringify(resume.skills).toLowerCase().includes("data corp"), "skills not polluted by experience")
}

console.log("\n[3] Pipe-delimited experience — title, company, location, dates on one line")
{
  const resume = parseResume(`David Park
david@email.com

EXPERIENCE
Senior Backend Engineer | CloudScale Inc. | San Francisco, CA | Mar 2021 - Present
• Led migrations.
Backend Engineer | DataWorks LLC | Austin, TX | Jun 2018 - Feb 2021
• Built APIs.
`)
  assert(resume.experience.length === 2, "two pipe entries", `got ${resume.experience.length}`)
  const e0 = resume.experience[0]
  assert(e0.position === "Senior Backend Engineer", "e0 position", `got "${e0.position}"`)
  assert(e0.company === "CloudScale Inc.", "e0 company", `got "${e0.company}"`)
  assert(e0.location === "San Francisco, CA", "e0 location", `got "${e0.location}"`)
  assert(e0.startDate === "Mar 2021" && e0.endDate === "Present", "e0 dates", `got ${e0.startDate}-${e0.endDate}`)
  assert(e0.current === true, "e0 current")
  const e1 = resume.experience[1]
  assert(e1.position === "Backend Engineer", "e1 position", `got "${e1.position}"`)
  assert(e1.company === "DataWorks LLC", "e1 company", `got "${e1.company}"`)
  assert(e1.location === "Austin, TX", "e1 location", `got "${e1.location}"`)
  assert(e1.startDate === "Jun 2018" && e1.endDate === "Feb 2021", "e1 dates", `got ${e1.startDate}-${e1.endDate}`)
}

console.log("\n[4] Date formats — seven variants normalized, rawText untouched")
{
  const formats: [string, string, string, boolean][] = [
    ["Jan 2024 - Present", "Jan 2024", "Present", true],
    ["January 2024 - Present", "Jan 2024", "Present", true],
    ["01/2024 - Present", "Jan 2024", "Present", true],
    ["2024 - Present", "2024", "Present", true],
    ["2022–2024", "2022", "2024", false],
    ["Jun 2021 to Dec 2023", "Jun 2021", "Dec 2023", false],
    ["2021 - 2023", "2021", "2023", false],
  ]
  for (const [raw, start, end, current] of formats) {
    const text = `Test User\ntest@email.com\n\nEXPERIENCE\nSoftware Engineer | Acme Corp | ${raw}\n• Work.`
    const resume = parseResume(text)
    const exp = resume.experience[0]
    assert(exp?.startDate === start, `date ${raw} -> start ${start}`, `got "${exp?.startDate}"`)
    assert(exp?.endDate === end, `date ${raw} -> end ${end}`, `got "${exp?.endDate}"`)
    assert(exp?.current === current, `date ${raw} -> current ${current}`, `got ${exp?.current}`)
    assert(resume.rawText === text, `date ${raw} leaves rawText untouched`)
  }
}

console.log("\n[5] Section alias variants — TECHNICAL SKILLS / WORK EXPERIENCE / ACADEMIC PROJECTS / CERTIFICATES")
{
  const resume = parseResume(`Mina Choi
mina@email.com

TECHNICAL SKILLS
React, Node.js, PostgreSQL

WORK EXPERIENCE
Frontend Developer | Nexa Corp | 2020 - 2023

ACADEMIC PROJECTS
E-Commerce Site | 2021

CERTIFICATES
AWS Solutions Architect | 2022
`)
  assert(has(resume.skills.flatMap((c) => c.skills), "React"), "alias skills React")
  assert(has(resume.skills.flatMap((c) => c.skills), "Node.js"), "alias skills Node.js")
  assert(has(resume.skills.flatMap((c) => c.skills), "PostgreSQL"), "alias skills PostgreSQL")
  assert(resume.experience.length === 1, "alias experience count")
  assert(resume.experience[0].position === "Frontend Developer", "alias experience position")
  assert(resume.experience[0].company === "Nexa Corp", "alias experience company")
  assert(resume.projects.length === 1, "alias projects count")
  assert(resume.projects[0].name === "E-Commerce Site", "alias project name", `got "${resume.projects[0].name}"`)
  assert(resume.certifications.length === 1, "alias certifications count")
  assert(resume.certifications[0].name === "AWS Solutions Architect", "alias cert name")
}

console.log("\n[6] Missing sections return empty arrays (no hallucination)")
{
  const resume = parseResume(`Sam Wu
sam@email.com
(555) 111-2222

SUMMARY
Software developer.

EXPERIENCE
Developer | Acme | 2020 - 2024
`)
  assert(resume.education.length === 0, "education empty when absent")
  assert(resume.projects.length === 0, "projects empty when absent")
  assert(resume.certifications.length === 0, "certifications empty when absent")
  assert(resume.achievements.length === 0, "achievements empty when absent")
  assert(resume.skills.length === 0, "skills empty when absent")
  assert(resume.experience.length === 1, "experience still parsed")
}

console.log("\n[7] Multiple jobs parsed as separate entries")
{
  const resume = parseResume(`Noah Kim
noah@email.com

EXPERIENCE
Software Engineer | Acme | 2020 - 2022
Frontend Engineer | Beta | 2022 - 2024
CTO | Gamma | 2024 - Present
`)
  assert(resume.experience.length === 3, "three jobs", `got ${resume.experience.length}`)
  assert(resume.experience[0].company === "Acme", "job1 company")
  assert(resume.experience[1].company === "Beta", "job2 company")
  assert(resume.experience[2].company === "Gamma", "job3 company")
  assert(resume.experience[2].current === true, "job3 current")
}

console.log("\n[8] Multiple education entries")
{
  const resume = parseResume(`Priya Nair
priya@email.com

EDUCATION
B.Sc. in Computer Science | University A | 2012 - 2016

M.S. in Data Science | University B | 2018 - 2020
`)
  assert(resume.education.length === 2, "two education entries", `got ${resume.education.length}`)
  assert(resume.education[0].institution === "University A", "edu1 institution", `got "${resume.education[0].institution}"`)
  assert(resume.education[1].institution === "University B", "edu2 institution", `got "${resume.education[1].institution}"`)
  assert(resume.education[0].startDate === "2012", "edu1 start")
  assert(resume.education[1].endDate === "2020", "edu2 end")
}

console.log("\n[9] Multiple URLs — LinkedIn, GitHub, portfolio distinguished")
{
  const resume = parseResume(`Jordan Blake
jordan.blake@email.com

https://jordanblake.dev
linkedin.com/in/jordanblake
github.com/jordanblake
`)
  assert(resume.personalInfo.linkedin === "https://linkedin.com/in/jordanblake", "linkedin URL", `got "${resume.personalInfo.linkedin}"`)
  assert(resume.personalInfo.github === "https://github.com/jordanblake", "github URL", `got "${resume.personalInfo.github}"`)
  assert(resume.personalInfo.portfolio === "https://jordanblake.dev", "portfolio URL", `got "${resume.personalInfo.portfolio}"`)
  assert(resume.personalInfo.email === "jordan.blake@email.com", "email not mistaken for URL")
}

console.log("\n[10] International phone numbers")
{
  const cases: [string, string][] = [
    ["+91 9876543210", "+91 9876543210"],
    ["+1 555 123 4567", "+1 555 123 4567"],
    ["9876543210", "9876543210"],
  ]
  for (const [phone, expected] of cases) {
    const resume = parseResume(`Test Person\ntest.person@email.com\n${phone}`)
    assert(resume.personalInfo.phone === expected, `phone ${phone}`, `got "${resume.personalInfo.phone}"`)
  }
  const noPhone = parseResume("Jane Doe\njane@email.com\n2015 - 2020")
  assert(noPhone.personalInfo.phone === "", "year range not mistaken for phone", `got "${noPhone.personalInfo.phone}"`)
}

console.log("\n[11] Skills separated by commas, pipes, slashes, bullets")
{
  const resume = parseResume(`Lee Fang
lee@email.com

SKILLS
Python, Go / JavaScript | SQL • Docker
`)
  const names = resume.skills.flatMap((c) => c.skills).map((s) => s.name.toLowerCase())
  for (const skill of ["python", "go", "javascript", "sql", "docker"]) {
    assert(names.includes(skill), `separated skill ${skill}`, `names=${names.join(", ")}`)
  }
}

console.log("\n[12] Malformed but readable — lowercase headings, irregular spacing, space-separated skills")
{
  const resume = parseResume(`aaron patel
aaron@email.com  555-123-4567

work experience
Junior Web Developer | Bright Apps | 2020-2024
Built a customer dashboard using React and Node.js.

technical skills
HTML CSS JavaScript Node.js
`)
  assert(resume.personalInfo.name === "aaron patel", "malformed name", `got "${resume.personalInfo.name}"`)
  assert(resume.personalInfo.email === "aaron@email.com", "malformed email")
  assert(resume.personalInfo.phone === "555-123-4567", "malformed phone", `got "${resume.personalInfo.phone}"`)
  assert(resume.experience.length === 1, "malformed experience count")
  const exp = resume.experience[0]
  assert(exp.position === "Junior Web Developer", "malformed position", `got "${exp.position}"`)
  assert(exp.company === "Bright Apps", "malformed company", `got "${exp.company}"`)
  assert(exp.startDate === "2020" && exp.endDate === "2024", "malformed dates", `got ${exp.startDate}-${exp.endDate}`)
  assert(exp.description.includes("dashboard"), "malformed description", `got "${exp.description}"`)
  const names = resume.skills.flatMap((c) => c.skills).map((s) => s.name.toLowerCase())
  for (const skill of ["html", "css", "javascript", "node.js"]) {
    assert(names.includes(skill), `malformed skill ${skill}`, `names=${names.join(", ")}`)
  }
}

console.log("\n[13] Image-only document flagged with low parseRate through the pipeline")
{
  const imageText = `John Smith
[image]
No text could be extracted from this document.
`
  const resume = parseResume(imageText)
  assert(typeof resume.personalInfo.email === "string", "image-only parse does not throw")
  const score = analyzeResume(resume)
  assert(score.parseRate !== undefined && score.parseRate < 40, "image-only parseRate low", `parseRate=${score.parseRate}`)
}

console.log("\n[14] No hallucination — empty description, unknown entries dropped, inferred vs explicit skills")
{
  const resume = parseResume(`Test User
test@email.com

EXPERIENCE
Developer | Acme | 2020 - 2024
• Did the work.

Miscelicious content that is not a real entry.

SKILLS
Python, Go
`)
  const exp = resume.experience.find((e) => e.company === "Acme")
  assert(!!exp, "real entry kept")
  assert(exp!.description === "", "description is empty, not fabricated", `got "${exp!.description}"`)
  assert(!JSON.stringify(resume.experience).includes("Role at"), "no fabricated 'Role at' text")
  assert(!JSON.stringify(resume.experience).includes("Miscelicious"), "non-entry line dropped from experience")
  const names = resume.skills.flatMap((c) => c.skills).map((s) => s.name.toLowerCase())
  assert(names.includes("python") && names.includes("go"), "explicit skills present")
}

console.log("\n[15] Inferred vs explicit skills distinction")
{
  const resume = parseResume(`Test User
test@email.com

SUMMARY
Python developer with container experience.

EXPERIENCE
Developer | Acme | 2020 - 2024
Worked with Kubernetes and Terraform daily.

SKILLS
Python, Go
`)
  const names = resume.skills.flatMap((c) => c.skills).map((s) => s.name.toLowerCase())
  assert(names.includes("python") && names.includes("go"), "explicit skills from SKILLS section")
  assert(!names.includes("kubernetes"), "kubernetes NOT silently promoted to explicit")
  assert((resume.inferredSkills ?? []).some((s) => s.toLowerCase() === "kubernetes"), "kubernetes in inferredSkills")
  assert((resume.inferredSkills ?? []).some((s) => s.toLowerCase() === "terraform"), "terraform in inferredSkills")
  assert(!(resume.inferredSkills ?? []).some((s) => s.toLowerCase() === "python"), "python not inferred (already explicit)")
}

console.log("\n[16] Dates on separate lines attach to the entry above")
{
  const resume = parseResume(`Taylor Reed
taylor@email.com

EXPERIENCE
Senior Developer
Global Systems Inc.
2019 - Present
• Owned the platform.

EDUCATION
Bachelor of Science in Computer Science
State University
2015 - 2019
`)
  assert(resume.experience.length === 1, "date-on-separate-line single entry")
  const exp = resume.experience[0]
  assert(exp.position === "Senior Developer", "position from own line", `got "${exp.position}"`)
  assert(exp.company === "Global Systems Inc.", "company from own line", `got "${exp.company}"`)
  assert(exp.startDate === "2019" && exp.endDate === "Present", "dates attached", `got ${exp.startDate}-${exp.endDate}`)
  assert(resume.education.length === 1, "education entry")
  assert(resume.education[0].institution === "State University", "education institution")
  assert(resume.education[0].endDate === "2019", "education dates attached")
}

console.log("\n[17] Two-column layout extracted from PDF (SKILLS\\tEXPERIENCE heading row)")
{
  const resume = parseResume(`Alex Morgan
alex.morgan@email.com | San Francisco, CA | (555) 123-4567

SUMMARY
Backend engineer with 6 years of experience in Python and PostgreSQL.

SKILLS\tEXPERIENCE
Python, Go, PostgreSQL\tSenior Backend Engineer
Docker, Kubernetes, AWS\tCloudScale Inc.
\tMar 2021 - Present
\t• Led a team migrating a monolith to microservices.
\t• Cut API p95 latency from 800ms to 120ms.
\tBackend Engineer
\tDataWorks LLC
\tJun 2018 - Feb 2021
\t• Built REST APIs in Python and Go serving 500K users.

EDUCATION
Bachelor of Science in Computer Science | University of Texas | 2012 - 2016
`)
  const names = resume.skills.flatMap((c) => c.skills).map((s) => s.name.toLowerCase())
  for (const skill of ["python", "go", "postgresql", "docker", "kubernetes", "aws"]) {
    assert(names.includes(skill), `two-column PDF skill ${skill}`, `names=${names.join(", ")}`)
  }
  assert(resume.experience.length === 2, "two-column PDF experience entries", `got ${resume.experience.length}`)
  const e0 = resume.experience[0]
  assert(e0.position === "Senior Backend Engineer", "two-column PDF e0 position", `got "${e0.position}"`)
  assert(e0.company === "CloudScale Inc.", "two-column PDF e0 company", `got "${e0.company}"`)
  assert(e0.startDate === "Mar 2021" && e0.endDate === "Present", "two-column PDF e0 dates")
  assert(!e0.description.toLowerCase().includes("docker"), "two-column PDF e0 description not polluted", `got "${e0.description}"`)
  const e1 = resume.experience[1]
  assert(e1.position === "Backend Engineer", "two-column PDF e1 position", `got "${e1.position}"`)
  assert(e1.company === "DataWorks LLC", "two-column PDF e1 company", `got "${e1.company}"`)
  assert(e1.location === "", "two-column PDF e1 no phantom location", `got "${e1.location}"`)
}

console.log(`\n=== Results: ${passCount} passed, ${failCount} failed ===`)
if (failCount > 0) {
  console.log("Failed:")
  for (const f of failures) console.log(`  - ${f}`)
  process.exit(1)
}
