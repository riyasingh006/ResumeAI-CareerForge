import { analyzeResume, matchJobDescription } from "../src/lib/ats/index.ts"
import { parseResume } from "../src/lib/parsers/resume-parser.ts"
import { parseJobDescription } from "../src/lib/ats/jd.ts"
import type { ATSScore, CompatibilityDimension } from "../src/types/index.ts"
import {
  STRONG_BACKEND_RESUME,
  WEAK_RESUME,
  IMAGE_ONLY_RESUME,
  STUFFED_RESUME,
  TABLE_RESUME,
  BACKEND_JD,
  SENIOR_FRONTEND_JD,
} from "./test-fixtures.mts"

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

const BREAKDOWN_KEYS = [
  "parsing",
  "sectionCompleteness",
  "contactInformation",
  "skills",
  "keywordMatch",
  "experienceRelevance",
  "jobTitleRelevance",
  "educationRelevance",
  "projectRelevance",
  "formatting",
  "achievementSignals",
  "keywordStuffing",
  "missingInformation",
]

function assertInvariants(score: ATSScore, label: string) {
  const c = score.compatibility
  assert(c.overallScore === score.overall, `${label}: compatibility.overallScore === ats.overall`, `compat=${c.overallScore} ats=${score.overall}`)
  assert(c.engine === "deterministic-compatibility-v1", `${label}: engine identifier`, c.engine)
  assert(c.breakdown.length === 13, `${label}: 13 breakdown dimensions`, `got ${c.breakdown.length}`)
  const keys = c.breakdown.map((d) => d.key)
  assert(JSON.stringify(keys) === JSON.stringify(BREAKDOWN_KEYS), `${label}: breakdown keys exact`, keys.join(","))
  for (const d of c.breakdown) {
    assert(typeof d.score === "number" && d.score >= 0 && d.score <= 100, `${label}: ${d.key} score in [0,100]`, `got ${d.score}`)
    assert(["evaluated", "not-applicable"].includes(d.status), `${label}: ${d.key} status valid`, d.status)
    assert(typeof d.label === "string" && d.label.length > 0, `${label}: ${d.key} label non-empty`)
    assert(typeof d.explanation === "string" && d.explanation.length > 0, `${label}: ${d.key} explanation non-empty`)
    assert(typeof d.weight === "number" && d.weight >= 0, `${label}: ${d.key} weight non-negative`, `got ${d.weight}`)
    assert(typeof d.weightBasis === "string" && d.weightBasis.length > 0, `${label}: ${d.key} weightBasis set`)
  }
  assert(Array.isArray(c.matchedKeywords) && Array.isArray(c.missingKeywords), `${label}: keyword lists are arrays`)
  assert(Array.isArray(c.matchedSkills) && Array.isArray(c.missingSkills), `${label}: skill lists are arrays`)
  assert(typeof c.keywordCoverage === "number" && c.keywordCoverage >= 0 && c.keywordCoverage <= 100, `${label}: coverage in [0,100]`, `got ${c.keywordCoverage}`)
  assert(Array.isArray(c.penalties), `${label}: penalties array`)
  assert(Array.isArray(c.warnings) && c.warnings.length <= 6, `${label}: warnings <= 6`, `got ${c.warnings.length}`)
  assert(Array.isArray(c.recommendations) && c.recommendations.length <= 8, `${label}: recommendations <= 8`, `got ${c.recommendations.length}`)
}

const dim = (score: ATSScore, key: string): CompatibilityDimension => {
  const found = score.compatibility.breakdown.find((d) => d.key === key)
  if (!found) throw new Error(`breakdown dimension "${key}" not found`)
  return found
}

console.log("=== ATS Compatibility Layer — Test Scenarios ===")

console.log("\n[1] Strong resume + matching JD → high overall, JD dims evaluated, score derived from data")
{
  const score = analyzeResume(parseResume(STRONG_BACKEND_RESUME), BACKEND_JD)
  assertInvariants(score, "strong+JD")
  assert(score.overall >= 70, "strong+JD overall high", `got ${score.overall}`)
  assert(dim(score, "keywordMatch").status === "evaluated" && dim(score, "keywordMatch").score > 0, "keywordMatch evaluated with score > 0", `got ${dim(score, "keywordMatch").score}`)
  assert(dim(score, "jobTitleRelevance").status === "evaluated", "jobTitleRelevance evaluated")
  assert(dim(score, "educationRelevance").status === "evaluated", "educationRelevance evaluated")
  assert(score.compatibility.keywordCoverage > 0, "keyword coverage > 0", `got ${score.compatibility.keywordCoverage}`)
  assert(score.compatibility.matchedKeywords.length > 0, "matched keywords non-empty", `got ${score.compatibility.matchedKeywords.length}`)
  assert(dim(score, "contactInformation").score === 100, "contact 100 derived from name+email+phone+links present", `got ${dim(score, "contactInformation").score}`)
  assert(dim(score, "formatting").score === 100, "formatting 100 for clean single-column text", `got ${dim(score, "formatting").score}`)
  assert(dim(score, "achievementSignals").score >= 50, "achievement signals reflect many metrics", `got ${dim(score, "achievementSignals").score}`)
}

console.log("\n[2] Weak resume + JD → low overall, many missing items, actionable warnings")
{
  const weak = analyzeResume(parseResume(WEAK_RESUME), BACKEND_JD)
  const strong = analyzeResume(parseResume(STRONG_BACKEND_RESUME), BACKEND_JD)
  assertInvariants(weak, "weak+JD")
  assert(weak.overall < strong.overall, "weak overall < strong overall", `weak=${weak.overall} strong=${strong.overall}`)
  assert(weak.overall < 60, "weak overall low", `got ${weak.overall}`)
  assert(weak.compatibility.missingKeywords.length > 0, "many missing JD keywords", `got ${weak.compatibility.missingKeywords.length}`)
  assert(weak.compatibility.missingSkills.length > 0, "missing skills reported", `got ${weak.compatibility.missingSkills.length}`)
  assert(weak.compatibility.warnings.length > 0, "warnings present for weak resume", `got ${weak.compatibility.warnings.length}`)
  assert(dim(weak, "contactInformation").score < 100, "weak resume missing contact fields", `got ${dim(weak, "contactInformation").score}`)
  assert(dim(weak, "sectionCompleteness").score < 100, "weak resume incomplete sections", `got ${dim(weak, "sectionCompleteness").score}`)
}

console.log("\n[3] Strong resume + unrelated JD → lower than matching JD, fewer matched keywords")
{
  const match = analyzeResume(parseResume(STRONG_BACKEND_RESUME), BACKEND_JD)
  const unrelated = analyzeResume(parseResume(STRONG_BACKEND_RESUME), SENIOR_FRONTEND_JD)
  assertInvariants(unrelated, "strong+frontend-JD")
  assert(unrelated.overall < match.overall, "unrelated JD overall < matching JD overall", `unrelated=${unrelated.overall} match=${match.overall}`)
  assert(dim(unrelated, "keywordMatch").score < dim(match, "keywordMatch").score, "keywordMatch lower for unrelated JD", `unrelated=${dim(unrelated, "keywordMatch").score} match=${dim(match, "keywordMatch").score}`)
  assert(unrelated.compatibility.missingKeywords.length > 0, "missing keywords for unrelated JD", `got ${unrelated.compatibility.missingKeywords.length}`)
}

console.log("\n[4] No JD → JD-dependent dims are not-applicable, deterministic output")
{
  const a = analyzeResume(parseResume(STRONG_BACKEND_RESUME))
  const b = analyzeResume(parseResume(STRONG_BACKEND_RESUME))
  assertInvariants(a, "no-JD")
  for (const key of ["keywordMatch", "jobTitleRelevance", "educationRelevance"]) {
    assert(dim(a, key).status === "not-applicable", `${key} not-applicable without JD`)
    assert(dim(a, key).score === 0, `${key} score 0 without JD`, `got ${dim(a, key).score}`)
  }
  assert(dim(a, "skills").status === "evaluated", "skills evaluated without JD")
  assert(dim(a, "formatting").status === "evaluated", "formatting evaluated without JD")
  assert(a.overall === b.overall, "deterministic overall across runs")
  assert(JSON.stringify(a.compatibility) === JSON.stringify(b.compatibility), "deterministic compatibility across runs")
  assert(a.compatibility.matchedSkills.length > 0, "fallback to detected skills when no JD", `got ${a.compatibility.matchedSkills.length}`)
}

console.log("\n[5] Missing required skills → lower requiredSkillMatch + explicit required/preferred recommendations")
{
  const jd = `Backend Engineer
Requirements:
• Must have 4 years of Python.
• Must have: Spark.
• Must have PostgreSQL.
• Preferred: Airflow.
• Preferred: Snowflake.
• Bonus: Kafka.`
  const parsed = parseJobDescription(jd)
  const reqNames = parsed.requiredSkills.map((s) => s.name.toLowerCase())
  const prefNames = parsed.preferredSkills.map((s) => s.name.toLowerCase())
  assert(reqNames.includes("spark") && reqNames.includes("python") && reqNames.includes("postgresql"), "JD required skills classified", reqNames.join(","))
  assert(prefNames.includes("airflow") && prefNames.includes("snowflake"), "JD preferred skills classified", prefNames.join(","))

  const score = analyzeResume(parseResume(STRONG_BACKEND_RESUME), jd)
  const match = matchJobDescription(parseResume(STRONG_BACKEND_RESUME), jd)
  assert(match.requiredSkillMatch === 67, "requiredSkillMatch 67 (Spark missing)", `got ${match.requiredSkillMatch}`)
  assert(match.preferredSkillMatch === 33, "preferredSkillMatch 33 (Kafka present)", `got ${match.preferredSkillMatch}`)
  assert(score.compatibility.missingSkills.includes("Spark"), "Spark in missingSkills", score.compatibility.missingSkills.join(","))
  assert(score.compatibility.recommendations.some((r: string) => /add spark.*required/i.test(r)), "recommendation flags missing required skill", score.compatibility.recommendations.join(" || "))
  assert(score.compatibility.recommendations.some((r: string) => /preferred/i.test(r)), "recommendation flags missing preferred skill", score.compatibility.recommendations.join(" || "))
}

console.log("\n[6] Keyword stuffing → penalty + warning + low stuffing dimension")
{
  const score = analyzeResume(parseResume(STUFFED_RESUME), BACKEND_JD)
  assertInvariants(score, "stuffed")
  assert(score.compatibility.penalties.some((p) => p.key === "keyword-stuffing"), "keyword-stuffing penalty recorded")
  assert(score.compatibility.warnings.some((w: string) => /stuffing/i.test(w)), "stuffing warning present", score.compatibility.warnings.join(" | "))
  assert(dim(score, "keywordStuffing").score === 40, "stuffing dimension 40 when stuffed", `got ${dim(score, "keywordStuffing").score}`)
}

console.log("\n[7] Two-column / tabbed resume → formatting downgraded with explicit issue")
{
  const score = analyzeResume(parseResume(TABLE_RESUME))
  assertInvariants(score, "table")
  assert(dim(score, "formatting").score < 100, "formatting < 100 for tabbed layout", `got ${dim(score, "formatting").score}`)
  assert(score.compatibility.warnings.some((w: string) => /column|table|layout/i.test(w)), "warning mentions layout issue", score.compatibility.warnings.join(" | "))
  assert(score.compatibility.recommendations.some((r: string) => /column|layout/i.test(r)), "recommendation mentions layout", score.compatibility.recommendations.join(" | "))
}

console.log("\n[8] Clean single-column resume → formatting 100, no layout warnings")
{
  const score = analyzeResume(parseResume(STRONG_BACKEND_RESUME))
  assert(dim(score, "formatting").score === 100, "formatting 100 for single-column", `got ${dim(score, "formatting").score}`)
  assert(!score.compatibility.warnings.some((w: string) => /column|table|layout/i.test(w)), "no layout warnings")
}

console.log("\n[9] Missing sections → section completeness and missing-information downgraded")
{
  const score = analyzeResume(parseResume(WEAK_RESUME))
  assert(dim(score, "sectionCompleteness").score < 100, "section completeness < 100", `got ${dim(score, "sectionCompleteness").score}`)
  assert(dim(score, "missingInformation").score < 100, "missing information < 100", `got ${dim(score, "missingInformation").score}`)
  assert(score.compatibility.warnings.some((w: string) => /missing/i.test(w)), "warning about missing information", score.compatibility.warnings.join(" | "))
}

console.log("\n[10] Multiple jobs → experience relevance explains detected roles")
{
  const score = analyzeResume(parseResume(STRONG_BACKEND_RESUME))
  const exp = score.compatibility.breakdown.find((d) => d.key === "experienceRelevance")
  assert(/3 role\(s\)/.test(exp.explanation), "explanation reports 3 roles", exp.explanation)
}

console.log("\n[11] Multiple education entries are parsed")
{
  const multiEdu = `Kevin Kim
kevin.kim@email.com | (555) 222-3333
EDUCATION
Bachelor of Science in Computer Science | State University | 2020 - 2024
Master of Science in Software Engineering | Tech Institute | 2024 - 2026
SKILLS
JavaScript, TypeScript, React, Node.js
`
  const resume = parseResume(multiEdu)
  assert(resume.education && resume.education.length === 2, "2 education entries parsed", `got ${resume.education?.length}`)
  const score = analyzeResume(resume)
  assert(score.compatibility.breakdown.some((d) => d.key === "educationRelevance"), "educationRelevance dimension present")
}

console.log("\n[12] Skill aliases match semantically (ML/machine learning, postgres/postgresql, js/javascript)")
{
  const jd = `Data Engineer
Required: Machine Learning, PostgreSQL, JavaScript.`
  const resumeText = `Jane Doe
jane@email.com | (555) 999-0000
Skills: ml, postgres, js, python, sql.
`
  const resume = parseResume(resumeText)
  const match = matchJobDescription(resume, jd)
  assert(match.requiredSkillMatch === 100, "all required skills matched via aliases", `got ${match.requiredSkillMatch}`)
  for (const s of ["Machine Learning", "Postgresql", "Javascript"]) {
    assert(match.matchedSkills.some((m: string) => m.toLowerCase() === s.toLowerCase()), `matched alias ${s}`, match.matchedSkills.join(","))
  }
  const score = analyzeResume(resume, jd)
  assert(score.compatibility.matchedSkills.length === 3, "compatibility matchedSkills via aliases", score.compatibility.matchedSkills.join(","))
}

console.log("\n[13] Required vs preferred separation is explicit")
{
  const jd = parseJobDescription(BACKEND_JD)
  const req = jd.requiredSkills.map((s) => s.name.toLowerCase())
  const pref = jd.preferredSkills.map((s) => s.name.toLowerCase())
  assert(req.includes("rest") || req.includes("rest api"), "REST classified required", req.join(","))
  assert(req.includes("microservices"), "microservices classified required", req.join(","))
  assert(pref.includes("graphql"), "graphql classified preferred", pref.join(","))
  assert(pref.includes("kafka"), "kafka classified preferred", pref.join(","))
  const all = new Set([...req, ...pref])
  assert(!all.has("python"), "python unspecified (not required/preferred)", all.size > 0 ? "" : "")
}

console.log("\n[14] Achievement-heavy resume → high achievement/impact signals derived from real metrics")
{
  const score = analyzeResume(parseResume(STRONG_BACKEND_RESUME))
  const impact = score.compatibility.breakdown.find((d) => d.key === "achievementSignals")
  assert(score.impact.metricCount >= 5, "multiple metrics detected", `got ${score.impact.metricCount}`)
  assert(impact.score >= 50, "achievement signals score high", `got ${impact.score}`)
}

console.log("\n[15] Poorly parsed resume → parsing/formatting downgraded with explicit warnings")
{
  const score = analyzeResume(parseResume(IMAGE_ONLY_RESUME))
  assertInvariants(score, "image-only")
  assert(dim(score, "parsing").score < 50, "parsing score low for image-only", `got ${dim(score, "parsing").score}`)
  assert(dim(score, "formatting").score < 100, "formatting downgraded for image-only", `got ${dim(score, "formatting").score}`)
  assert(score.compatibility.warnings.some((w: string) => /image-only|parse/i.test(w)), "warning about extraction failure", score.compatibility.warnings.join(" | "))
  assert(dim(score, "missingInformation").score === 0, "missing information severe for image-only", `got ${dim(score, "missingInformation").score}`)
}

console.log("\n=== Results: " + passCount + " passed, " + failCount + " failed ===")
if (failCount > 0) {
  console.log("Failures: " + failures.join(", "))
  process.exit(1)
}
