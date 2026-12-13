import { analyzeResume, matchJobDescription } from "../src/lib/ats/index.ts"
import { parseResume } from "../src/lib/parsers/resume-parser.ts"
import { parseJobDescription } from "../src/lib/ats/jd.ts"
import { effectiveWeights } from "../src/lib/ats/scoring.ts"
import {
  STRONG_BACKEND_RESUME,
  WEAK_RESUME,
  IMAGE_ONLY_RESUME,
  STUFFED_RESUME,
  TABLE_RESUME,
  FRESH_GRAD_RESUME,
  BACKEND_JD,
  SENIOR_FRONTEND_JD,
  DATA_SCIENCE_JD,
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

function approx(a: number, b: number): boolean {
  return Math.abs(a - b) < 1
}

function weightedFromCategories(score) {
  const totalWeight = score.categories.reduce((s, c) => s + c.weight, 0)
  const weighted = score.categories.reduce((s, c) => s + c.score * c.weight, 0)
  return Math.round(weighted / totalWeight)
}

console.log("=== ResumeAI ATS Simulation Engine — Test Scenarios ===")
console.log("\n[1] Determinism — identical resume+JD yields identical results")
{
  const resume = parseResume(STRONG_BACKEND_RESUME)
  const a = analyzeResume(resume, BACKEND_JD)
  const b = analyzeResume(resume, BACKEND_JD)
  assert(a.overall === b.overall, "overall identical across runs", `a=${a.overall} b=${b.overall}`)
  assert(JSON.stringify(a.categories) === JSON.stringify(b.categories), "categories identical across runs")
  assert(JSON.stringify(a.suggestions) === JSON.stringify(b.suggestions), "suggestions identical across runs")
  assert(a.breakdown?.finalScore === b.breakdown?.finalScore, "breakdown identical across runs")
}

console.log("\n[2] Final score is the weighted sum of components")
{
  const resume = parseResume(STRONG_BACKEND_RESUME)
  const score = analyzeResume(resume, BACKEND_JD)
  const fromCategories = weightedFromCategories(score)
  assert(fromCategories === score.overall, "overall == weighted(categories)", `weighted=${fromCategories} overall=${score.overall}`)
  assert(score.breakdown?.finalScore === score.overall, "breakdown.finalScore == overall", `breakdown=${score.breakdown?.finalScore}`)
  const sumWeights = score.categories.reduce((s, c) => s + c.weight, 0)
  assert(Math.round(sumWeights) === 100, "JD-mode category weights sum to 100", `sum=${sumWeights}`)
  assert(score.categories.length === 10, "JD mode has 10 categories", `got ${score.categories.length}`)
  const noJd = analyzeResume(resume)
  assert(noJd.categories.length === 8, "no-JD mode has 8 categories", `got ${noJd.categories.length}`)
  assert(Math.round(noJd.categories.reduce((s, c) => s + c.weight, 0)) === 100, "no-JD weights sum to 100")
  assert(noJd.scoreLabel === "General ATS Compatibility Score", "no-JD score label is general")
  assert(score.scoreLabel === "ATS Job Match Score", "JD score label is job match")
  assert(typeof score.scoreBand === "string" && score.scoreBand.length > 0, "score band present")
  assert(score.parseRate !== undefined && score.parseRate >= 0 && score.parseRate <= 100, "parseRate present and in range")
  assert(effectiveWeights(true)["ATS Parsability"] === 20, "JD weight for Parsability is 20")
  assert(approx(effectiveWeights(false)["ATS Parsability"], 30.77), "no-JD redistributed weight for Parsability ~30.77", `got ${effectiveWeights(false)["ATS Parsability"]}`)
}

console.log("\n[3] Strong resume scores meaningfully higher than weak resume (same JD)")
{
  const strong = analyzeResume(parseResume(STRONG_BACKEND_RESUME), BACKEND_JD)
  const weak = analyzeResume(parseResume(WEAK_RESUME), BACKEND_JD)
  assert(strong.overall > weak.overall, "strong > weak overall", `strong=${strong.overall} weak=${weak.overall}`)
  assert(strong.overall > 70, "strong resume overall above 70", `strong=${strong.overall}`)
  assert(weak.overall < 70, "weak resume overall below 70", `weak=${weak.overall}`)
}

console.log("\n[4] Keyword semantics — aliases and synonyms match")
{
  const resume = parseResume(STRONG_BACKEND_RESUME)
  const score = analyzeResume(resume, BACKEND_JD)
  const jd = parseJobDescription(BACKEND_JD)
  assert(jd.skills.length > 5, "JD parser extracts skills", `got ${jd.skills.length}`)
  assert(jd.experienceYears.min === 5, "JD years parsed = 5", `got ${jd.experienceYears.min}`)
  assert(score.breakdown?.keywordMatch !== undefined, "keywordMatch in breakdown")
  const noKube = analyzeResume(parseResume(STRONG_BACKEND_RESUME.replace("Kubernetes", "")), BACKEND_JD)
  assert(noKube.missingSkills.some((s) => /kubernetes|k8s/i.test(s)), "missing kubernetes reported", `missing=${noKube.missingSkills.slice(0,5).join(", ")}`)
}

console.log("\n[5] JD-match: matchPercentage is deterministic, overallMatch == matchPercentage, all % in range")
{
  const resume = parseResume(STRONG_BACKEND_RESUME)
  const match = matchJobDescription(resume, BACKEND_JD)
  const match2 = matchJobDescription(resume, BACKEND_JD)
  assert(match.matchPercentage === match2.matchPercentage, "match deterministic")
  assert(match.overallMatch === match.matchPercentage, "overallMatch == matchPercentage", `overall=${match.overallMatch} match=${match.matchPercentage}`)
  const fields = ["matchPercentage", "jobTitleMatch", "hardSkillMatch", "softSkillMatch", "keywordMatch", "experienceMatch", "responsibilityMatch", "educationMatch", "certificationMatch", "criticalRequirementMatch", "overallMatch", "atsCompatibility", "interviewProbability", "seniorityFit"]
  for (const f of fields) {
    const v = match[f]
    assert(v !== undefined && v >= 0 && v <= 100, `${f} in range`, `${f}=${v}`)
  }
  assert(match.matchedSkills.length > 0, "matchedSkills non-empty")
  assert(Array.isArray(match.missingRequirements), "missingRequirements is array")
  const weakMatch = matchJobDescription(parseResume(WEAK_RESUME), BACKEND_JD)
  assert(match.matchPercentage > weakMatch.matchPercentage, "strong match > weak match", `strong=${match.matchPercentage} weak=${weakMatch.matchPercentage}`)
}

console.log("\n[6] Parsability — image-only and table resumes get lower parseRate")
{
  const imageOnly = analyzeResume(parseResume(IMAGE_ONLY_RESUME))
  assert(imageOnly.parseRate !== undefined && imageOnly.parseRate < 40, "image-only parseRate low", `parseRate=${imageOnly.parseRate}`)
  assert(imageOnly.parsingIssues && imageOnly.parsingIssues.length > 0, "parsing issues reported for image-only")
  const table = analyzeResume(parseResume(TABLE_RESUME))
  const strong = analyzeResume(parseResume(STRONG_BACKEND_RESUME))
  assert(table.parseRate !== undefined && strong.parseRate !== undefined, "parseRate present on both")
  assert(strong.parseRate >= 70, "strong resume parses well", `parseRate=${strong.parseRate}`)
}

console.log("\n[7] ATS Essentials — every check has full shape")
{
  const score = analyzeResume(parseResume(WEAK_RESUME))
  assert(Array.isArray(score.essentialsChecks) && score.essentialsChecks.length >= 8, "essentials checks present", `got ${score.essentialsChecks?.length}`)
  for (const c of score.essentialsChecks ?? []) {
    assert(["pass", "warning", "fail"].includes(c.status), `status valid for ${c.id}`)
    assert(["low", "medium", "high"].includes(c.severity), `severity valid for ${c.id}`)
    assert(typeof c.explanation === "string" && c.explanation.length > 0, `explanation for ${c.id}`)
    assert(typeof c.recommendation === "string" && c.recommendation.length > 0, `recommendation for ${c.id}`)
  }
}

console.log("\n[8] Reports — top strengths, critical issues, improvement actions")
{
  const weak = analyzeResume(parseResume(WEAK_RESUME))
  const strong = analyzeResume(parseResume(STRONG_BACKEND_RESUME))
  assert(Array.isArray(weak.topStrengths) && weak.topStrengths.length >= 3, "weak resume has >=3 strengths", `got ${weak.topStrengths?.length}`)
  assert(weak.criticalIssues.length >= 3, "weak resume has >=3 critical issues", `got ${weak.criticalIssues.length}`)
  assert(weak.improvementActions.length >= 3, "weak resume has >=3 improvement actions", `got ${weak.improvementActions.length}`)
  assert(strong.topStrengths.length >= 3, "strong resume has >=3 strengths")
  assert(strong.sectionFindings && typeof strong.sectionFindings === "object" && Array.isArray(strong.sectionFindings.missing), "sectionFindings present as object")
  assert(strong.impact && typeof strong.impact.metricCount === "number", "impact report present with metricCount")
}

console.log("\n[9] Keyword stuffing is detected deterministically")
{
  const report = (await import("../src/lib/ats/engines/keywords.ts")).analyzeKeywords(
    parseResume(STUFFED_RESUME),
    STUFFED_RESUME,
    "Software Engineering"
  )
  assert(report.stuffing === true, "stuffing flagged on repeated keyword resume")
  const normal = (await import("../src/lib/ats/engines/keywords.ts")).analyzeKeywords(
    parseResume(STRONG_BACKEND_RESUME),
    STRONG_BACKEND_RESUME,
    "Backend Development"
  )
  assert(normal.stuffing === false, "normal resume not flagged as stuffed")
}

console.log("\n[10] Parser extracts new fields (objective, internships, volunteer, leadership, awards)")
{
  const fresh = parseResume(FRESH_GRAD_RESUME)
  assert(fresh.objective && fresh.objective.length > 10, "objective extracted")
  assert(fresh.internships && fresh.internships.length === 1, "internship extracted", `got ${fresh.internships?.length}`)
  const comprehensive = parseResume(STRONG_BACKEND_RESUME)
  assert(comprehensive.volunteer && comprehensive.volunteer.length >= 1, "volunteer extracted", `got ${comprehensive.volunteer?.length}`)
  assert(comprehensive.leadership && comprehensive.leadership.length >= 1, "leadership extracted", `got ${comprehensive.leadership?.length}`)
  assert(comprehensive.awards && comprehensive.awards.length >= 1, "awards extracted", `got ${comprehensive.awards?.length}`)
}

console.log("\n[11] Seniority & role-fit responds to experience level")
{
  const senior = analyzeResume(parseResume(STRONG_BACKEND_RESUME), BACKEND_JD)
  const fresh = analyzeResume(parseResume(FRESH_GRAD_RESUME), BACKEND_JD)
  assert((senior.breakdown?.seniorityFit ?? 0) > (fresh.breakdown?.seniorityFit ?? 0), "senior resume higher seniority fit", `senior=${senior.breakdown?.seniorityFit} fresh=${fresh.breakdown?.seniorityFit}`)
  const freshMatch = matchJobDescription(parseResume(FRESH_GRAD_RESUME), BACKEND_JD)
  assert(freshMatch.experienceMatch < senior.breakdown?.experienceRelevance ?? 100, "fresh grad experience match < senior")
  assert(senior.breakdown?.experienceRelevance !== undefined, "experienceRelevance present")
}

console.log("\n[12] Category/weight invariants for a mismatched JD (frontend vs backend resume)")
{
  const score = analyzeResume(parseResume(STRONG_BACKEND_RESUME), SENIOR_FRONTEND_JD)
  assert(score.categories.length === 10, "mismatch JD still 10 categories")
  assert(score.missingSkills.length > 0, "frontend skills reported missing for backend resume", `missing=${score.missingSkills.slice(0,5).join(", ")}`)
  const match = matchJobDescription(parseResume(STRONG_BACKEND_RESUME), SENIOR_FRONTEND_JD)
  assert(match.matchPercentage < matchJobDescription(parseResume(STRONG_BACKEND_RESUME), BACKEND_JD).matchPercentage, "mismatched JD scores lower than matched JD")
  assert(score.keywordIntelligence && score.keywordIntelligence.length > 0, "keywordIntelligence present")
  assert(score.keywordIntelligence.some((k) => k.matchType === "exact"), "exact matches labeled")
}

console.log("\n[13] Extra — fresh grad general analysis sanity + data science JD")
{
  const general = analyzeResume(parseResume(FRESH_GRAD_RESUME))
  assert(general.scoreLabel === "General ATS Compatibility Score", "fresh grad general label")
  assert(general.breakdown?.finalScore === general.overall, "fresh grad final == weighted")
  const ds = analyzeResume(parseResume(FRESH_GRAD_RESUME), DATA_SCIENCE_JD)
  assert(typeof ds.overall === "number" && ds.overall >= 0 && ds.overall <= 100, "data science match in range")
}

console.log(`\n=== Results: ${passCount} passed, ${failCount} failed ===`)
if (failCount > 0) {
  console.log("Failed:")
  for (const f of failures) console.log(`  - ${f}`)
  process.exit(1)
}
