import type {
  InterviewQuestion, ParsedResumeData, QuestionImportance,
  DifficultyLevel, InterviewCategory, AIAnswer, AnswerStrategy,
  CodingSolution, ProjectQuestionDetail
} from "@/types/interview"
import { generateId } from "@/lib/utils"

const MAX_DYNAMIC_QUESTIONS = 200

function makeStrategy(followUps: string[] = []): AnswerStrategy {
  return {
    howInterviewerExpects: "The interviewer wants to see your thought process, not just the final answer. They evaluate how you break down problems, communicate your approach, and handle edge cases.",
    whyStrong: "This answer demonstrates clear reasoning, covers trade-offs, and shows practical experience. It addresses both theoretical knowledge and real-world application.",
    mistakesToAvoid: [
      "Jumping straight to a solution without explaining your thought process",
      "Ignoring edge cases and error handling",
      "Using jargon without explaining the concepts",
      "Being overconfident or dismissive of alternatives",
      "Not asking clarifying questions when needed",
    ],
    confidenceTips: [
      "Start with 'Let me think about this step by step' to buy time",
      "Use a structured approach: problem, approach, solution, tradeoffs",
      "Maintain steady eye contact and speak at a measured pace",
      "Be honest about what you don't know and how you would learn it",
    ],
    bodyLanguageTips: [
      "Sit upright but relaxed, avoid crossing arms",
      "Use hand gestures naturally to explain concepts",
      "Nod to show understanding when the interviewer speaks",
      "Lean slightly forward to show engagement",
    ],
    voiceToneTips: [
      "Speak clearly and at a moderate pace",
      "Vary your tone to emphasize key points",
      "Pause briefly after important statements for impact",
      "Avoid upspeak (raising pitch at end of sentences)",
    ],
    eyeContactTips: [
      "Maintain consistent eye contact, but not staring",
      "Look at the camera if it's a virtual interview",
      "Break eye contact naturally when thinking",
      "Engage all interviewers equally in panel interviews",
    ],
    communicationTips: [
      "Structure answers using frameworks like STAR or CIRCLES",
      "Use 'we' for team achievements and 'I' for personal contributions",
      "Quantify results with metrics and percentages",
      "Be concise but comprehensive - aim for 2-3 minutes per answer",
    ],
    followUpQuestions: followUps.length > 0 ? followUps : [
      "Can you provide a specific example?",
      "How would you handle this at scale?",
      "What alternatives did you consider?",
    ],
  }
}

function makeAnswers(content: string): AIAnswer[] {
  return [
    { type: "strong", content },
    { type: "best", content: content + "\n\nAdditionally, in a production environment, you would also consider monitoring, alerting, and gradual rollout strategies. The key differentiator is thinking about the entire lifecycle, not just the implementation. Top candidates always discuss error handling, logging, observability, and failure modes." },
    { type: "topper", content: content + "\n\nFrom my experience at a top tech company, we approached this by first establishing clear metrics for success, then iterating with continuous feedback loops. The most important insight is that the simplest solution that meets requirements is often the best — avoid over-engineering. However, design for scale from day one by choosing the right abstractions. FAANG companies specifically look for candidates who can balance speed of delivery with long-term maintainability." },
    { type: "professional", content: "A professional approach involves:\n1. Understanding requirements thoroughly through stakeholder discussion\n2. Evaluating multiple solutions with clear tradeoff analysis\n3. Implementing with best practices: testing, documentation, code reviews\n4. Monitoring post-deployment and iterating based on feedback\n\n" + content + "\n\nThe professional answer also emphasizes collaboration with cross-functional teams and aligning technical decisions with business goals." },
    { type: "beginner", content: "Here's a simple way to understand this:\n\nThink of it like organizing your room. First, you need to know what you have, where things should go, and how to find them quickly. The same principle applies here.\n\n" + content.split('.')[0] + ".\n\nAs you practice more, you'll learn the advanced patterns. The key is to start with understanding the basic problem, then gradually add complexity. Don't worry if you don't get it right away — every expert was once a beginner." },
  ]
}

function makeCodingSolution(problem: string, bruteForceCode: string, optimizedCode: string): CodingSolution {
  return {
    bruteForce: {
      approach: "The brute force approach iterates through all possible combinations to find the answer. While it's straightforward to implement and verify, it's inefficient for large inputs.",
      code: bruteForceCode,
      timeComplexity: "O(n\u00B2) in the worst case",
      spaceComplexity: "O(1) as no extra space is needed beyond the input",
    },
    optimized: {
      approach: "The optimized solution uses a hash map / two-pointer technique to reduce time complexity. It trades a small amount of space for significant time savings.",
      code: optimizedCode,
      timeComplexity: "O(n) time by processing each element once",
      spaceComplexity: "O(n) for the hash map in worst case",
    },
    bestInterviewApproach: "Start by explaining the brute force approach to show you understand the problem, then discuss why it's inefficient. Present the optimized solution, explaining the trade-off between time and space. Write clean, well-named code and test with an example. Mention edge cases like empty input, duplicates, and large inputs.",
    commonMistakes: [
      "Not handling edge cases (empty array, single element, no solution found)",
      "Off-by-one errors in array indices",
      "Modifying the input array unintentionally",
      "Using extra space unnecessarily",
      "Not discussing time/space complexity until asked",
      "Writing buggy code without testing mentally",
    ],
  }
}

function makeProjectDetail(): ProjectQuestionDetail {
  return {
    explainArchitecture: "The architecture followed a microservices pattern with a React frontend, Node.js API gateway, and separate services for authentication, data processing, and notifications. Each service was dockerized and deployed on Kubernetes with auto-scaling enabled based on CPU and memory metrics.",
    challenges: [
      "Handling real-time data synchronization across microservices",
      "Managing state consistency between distributed services",
      "Optimizing database queries for sub-100ms response times",
      "Implementing reliable event-driven communication with Kafka",
    ],
    optimization: "We implemented Redis caching for frequently accessed data, used database indexing strategies, and set up CDN for static assets. The API gateway handled request aggregation and reduced round trips by 60%.",
    deployment: "Deployed using GitHub Actions CI/CD pipeline with Docker containers on AWS EKS. Used Terraform for infrastructure as code and implemented blue-green deployment to minimize downtime.",
    scalability: "The system was designed to handle horizontal scaling by making services stateless. Auto-scaling policies were configured to add instances when CPU exceeded 70%. Database read replicas handled read-heavy workloads.",
    security: "Implemented JWT-based authentication, HTTPS everywhere, input sanitization, rate limiting, SQL injection prevention, and regular security audits. Secrets were managed via AWS Secrets Manager.",
    futureImprovements: [
      "Implement WebSocket for real-time features",
      "Add GraphQL API layer for flexible data fetching",
      "Implement chaos engineering for fault tolerance testing",
      "Add comprehensive observability with distributed tracing",
    ],
  }
}

function importanceBadge(): QuestionImportance {
  const weights: { imp: QuestionImportance; w: number }[] = [
    { imp: "most-important", w: 15 },
    { imp: "frequently-asked", w: 25 },
    { imp: "high-probability", w: 20 },
    { imp: "intermediate", w: 25 },
    { imp: "least-important", w: 15 },
  ]
  const total = weights.reduce((s, i) => s + i.w, 0)
  let r = Math.random() * total
  for (const w of weights) {
    r -= w.w
    if (r <= 0) return w.imp
  }
  return "intermediate"
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function filterByDifficulty<T extends { difficulty: DifficultyLevel }>(qs: T[], difficulty: DifficultyLevel): T[] {
  if (difficulty === "mixed") return qs
  if (difficulty === "faang") return qs.filter(q => q.difficulty === "hard" || q.difficulty === "medium")
  return qs.filter(q => q.difficulty === difficulty)
}

function pickRandom<T>(arr: T[], count: number): T[] {
  return shuffle(arr).slice(0, count)
}

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim()
}

function isDuplicate(a: string, b: string): boolean {
  const na = normalizeText(a)
  const nb = normalizeText(b)
  if (na === nb) return true
  if (na.includes(nb) || nb.includes(na)) return true
  const wordsA = new Set(na.split(" "))
  const wordsB = nb.split(" ")
  const overlap = wordsB.filter(w => wordsA.has(w)).length
  return overlap / wordsB.length > 0.85
}

function deduplicate(questions: InterviewQuestion[]): InterviewQuestion[] {
  const result: InterviewQuestion[] = []
  for (const q of questions) {
    if (!result.some(r => isDuplicate(r.question, q.question))) {
      result.push(q)
    }
  }
  return result
}

// ─── Expanded Static Question Pools ─────────────────────────────────────────

interface CodingQ { q: string; difficulty: DifficultyLevel; bf: string; opt: string }

const CODING_QUESTIONS: CodingQ[] = [
  { q: "Given an array of integers, find two numbers that sum to a target.", difficulty: "easy", bf: `function twoSum(arr, target) {\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = i + 1; j < arr.length; j++) {\n      if (arr[i] + arr[j] === target) return [i, j];\n    }\n  }\n  return [];\n}`, opt: `function twoSum(arr, target) {\n  const map = new Map();\n  for (let i = 0; i < arr.length; i++) {\n    const complement = target - arr[i];\n    if (map.has(complement)) return [map.get(complement), i];\n    map.set(arr[i], i);\n  }\n  return [];\n}` },
  { q: "Find the longest substring without repeating characters.", difficulty: "medium", bf: `function lengthOfLongestSubstring(s) {\n  let maxLen = 0;\n  for (let i = 0; i < s.length; i++) {\n    const seen = new Set();\n    for (let j = i; j < s.length; j++) {\n      if (seen.has(s[j])) break;\n      seen.add(s[j]);\n      maxLen = Math.max(maxLen, j - i + 1);\n    }\n  }\n  return maxLen;\n}`, opt: `function lengthOfLongestSubstring(s) {\n  const charMap = new Map();\n  let left = 0, maxLen = 0;\n  for (let right = 0; right < s.length; right++) {\n    if (charMap.has(s[right])) left = Math.max(left, charMap.get(s[right]) + 1);\n    charMap.set(s[right], right);\n    maxLen = Math.max(maxLen, right - left + 1);\n  }\n  return maxLen;\n}` },
  { q: "Merge two sorted linked lists into one sorted list.", difficulty: "easy", bf: `function mergeTwoLists(l1, l2) {\n  if (!l1) return l2; if (!l2) return l1;\n  let curr = new ListNode(0), tail = curr;\n  while (l1 && l2) {\n    if (l1.val < l2.val) { tail.next = l1; l1 = l1.next; }\n    else { tail.next = l2; l2 = l2.next; }\n    tail = tail.next;\n  }\n  tail.next = l1 || l2;\n  return curr.next;\n}`, opt: `function mergeTwoLists(l1, l2) {\n  if (!l1) return l2; if (!l2) return l1;\n  if (l1.val < l2.val) { l1.next = mergeTwoLists(l1.next, l2); return l1; }\n  l2.next = mergeTwoLists(l1, l2.next); return l2;\n}` },
  { q: "Design a rate limiter for an API endpoint.", difficulty: "hard", bf: `class RateLimiter {\n  constructor(limit, windowMs) {\n    this.limit = limit; this.windowMs = windowMs; this.requests = new Map();\n  }\n  allow(key) {\n    const now = Date.now();\n    const timestamps = this.requests.get(key) || [];\n    const recent = timestamps.filter(t => now - t < this.windowMs);\n    if (recent.length >= this.limit) return false;\n    recent.push(now); this.requests.set(key, recent); return true;\n  }\n}`, opt: `class SlidingWindowRateLimiter {\n  constructor(limit, windowMs) {\n    this.limit = limit; this.windowMs = windowMs; this.buckets = new Map();\n  }\n  allow(key) {\n    const now = Date.now();\n    const bucket = this.buckets.get(key) || { count: 0, windowStart: now };\n    if (now - bucket.windowStart >= this.windowMs) { bucket.count = 0; bucket.windowStart = now; }\n    if (bucket.count >= this.limit) return false;\n    bucket.count++; this.buckets.set(key, bucket); return true;\n  }\n}` },
  { q: "Implement a deep clone function in JavaScript.", difficulty: "medium", bf: `function deepClone(obj) {\n  return JSON.parse(JSON.stringify(obj));\n}`, opt: `function deepClone(obj, hash = new WeakMap()) {\n  if (obj === null || typeof obj !== 'object') return obj;\n  if (hash.has(obj)) return hash.get(obj);\n  const clone = Array.isArray(obj) ? [] : {};\n  hash.set(obj, clone);\n  for (const key in obj) {\n    if (Object.prototype.hasOwnProperty.call(obj, key)) clone[key] = deepClone(obj[key], hash);\n  }\n  return clone;\n}` },
  { q: "Find the maximum subarray sum (Kadane's Algorithm).", difficulty: "easy", bf: `function maxSubarraySum(arr) {\n  let maxSum = -Infinity;\n  for (let i = 0; i < arr.length; i++) {\n    let sum = 0;\n    for (let j = i; j < arr.length; j++) { sum += arr[j]; maxSum = Math.max(maxSum, sum); }\n  }\n  return maxSum;\n}`, opt: `function maxSubarraySum(arr) {\n  let maxEndingHere = arr[0], maxSoFar = arr[0];\n  for (let i = 1; i < arr.length; i++) {\n    maxEndingHere = Math.max(arr[i], maxEndingHere + arr[i]);\n    maxSoFar = Math.max(maxSoFar, maxEndingHere);\n  }\n  return maxSoFar;\n}` },
  { q: "Reverse a linked list in groups of K.", difficulty: "hard", bf: `function reverseKGroup(head, k) {\n  const nodes = []; let curr = head;\n  while (curr) { nodes.push(curr.val); curr = curr.next; }\n  for (let i = 0; i + k <= nodes.length; i += k) {\n    let l = i, r = i + k - 1;\n    while (l < r) { [nodes[l], nodes[r]] = [nodes[r], nodes[l]]; l++; r--; }\n  }\n  let dummy = new ListNode(0), tail = dummy;\n  for (const val of nodes) { tail.next = new ListNode(val); tail = tail.next; }\n  return dummy.next;\n}`, opt: `function reverseKGroup(head, k) {\n  let count = 0, curr = head;\n  while (curr && count < k) { curr = curr.next; count++; }\n  if (count < k) return head;\n  let prev = null, next = null, node = head;\n  for (let i = 0; i < k; i++) { next = node.next; node.next = prev; prev = node; node = next; }\n  head.next = reverseKGroup(node, k); return prev;\n}` },
  { q: "Design a URL shortening service like TinyURL.", difficulty: "medium", bf: `class URLShortener {\n  constructor() { this.map = new Map(); }\n  encode(longUrl) {\n    const key = Math.random().toString(36).substring(2, 8);\n    this.map.set(key, longUrl); return "https://short.url/" + key;\n  }\n  decode(shortUrl) { return this.map.get(shortUrl.split("/").pop()); }\n}`, opt: `class URLShortener {\n  constructor() { this.map = new Map(); this.counter = 1000000; this.chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; }\n  encode(longUrl) {\n    this.counter++; let id = this.counter, key = "";\n    while (id > 0) { key = this.chars[id % 62] + key; id = Math.floor(id / 62); }\n    this.map.set(key, longUrl); return "https://short.url/" + key;\n  }\n  decode(shortUrl) { return this.map.get(shortUrl.split("/").pop()); }\n}` },
  { q: "Implement an LRU Cache with O(1) get and put operations.", difficulty: "hard", bf: `class LRUCache {\n  constructor(capacity) { this.capacity = capacity; this.cache = new Map(); }\n  get(key) {\n    if (!this.cache.has(key)) return -1;\n    const val = this.cache.get(key); this.cache.delete(key); this.cache.set(key, val); return val;\n  }\n  put(key, val) {\n    this.cache.delete(key);\n    if (this.cache.size >= this.capacity) this.cache.delete(this.cache.keys().next().value);\n    this.cache.set(key, val);\n  }\n}`, opt: `class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity; this.map = new Map();\n  }\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const val = this.map.get(key); this.map.delete(key); this.map.set(key, val); return val;\n  }\n  put(key, val) {\n    this.map.delete(key);\n    if (this.map.size >= this.capacity) this.map.delete(this.map.keys().next().value);\n    this.map.set(key, val);\n  }\n}` },
  { q: "Find all unique triplets in an array that sum to zero.", difficulty: "medium", bf: `function threeSum(nums) {\n  const result = [];\n  for (let i = 0; i < nums.length - 2; i++)\n    for (let j = i + 1; j < nums.length - 1; j++)\n      for (let k = j + 1; k < nums.length; k++)\n        if (nums[i] + nums[j] + nums[k] === 0) result.push([nums[i], nums[j], nums[k]]);\n  return result;\n}`, opt: `function threeSum(nums) {\n  nums.sort((a, b) => a - b); const result = [];\n  for (let i = 0; i < nums.length - 2; i++) {\n    if (i > 0 && nums[i] === nums[i-1]) continue;\n    let l = i + 1, r = nums.length - 1;\n    while (l < r) {\n      const sum = nums[i] + nums[l] + nums[r];\n      if (sum === 0) { result.push([nums[i], nums[l], nums[r]]); while (l < r && nums[l] === nums[l+1]) l++; while (l < r && nums[r] === nums[r-1]) r--; l++; r--; }\n      else if (sum < 0) l++; else r--;\n    }\n  }\n  return result;\n}` },
  { q: "Check if a binary tree is a valid binary search tree.", difficulty: "medium", bf: `function isValidBST(root) {\n  if (!root) return true;\n  function check(node, min, max) {\n    if (!node) return true;\n    if (node.val <= min || node.val >= max) return false;\n    return check(node.left, min, node.val) && check(node.right, node.val, max);\n  }\n  return check(root, -Infinity, Infinity);\n}`, opt: `function isValidBST(root) {\n  let prev = -Infinity;\n  function inorder(node) {\n    if (!node) return true;\n    if (!inorder(node.left)) return false;\n    if (node.val <= prev) return false;\n    prev = node.val;\n    return inorder(node.right);\n  }\n  return inorder(root);\n}` },
  { q: "Find the median of two sorted arrays in O(log(m+n)) time.", difficulty: "hard", bf: `function findMedian(nums1, nums2) {\n  const merged = [...nums1, ...nums2].sort((a, b) => a - b);\n  const mid = Math.floor(merged.length / 2);\n  return merged.length % 2 ? merged[mid] : (merged[mid - 1] + merged[mid]) / 2;\n}`, opt: `function findMedian(nums1, nums2) {\n  if (nums1.length > nums2.length) return findMedian(nums2, nums1);\n  const m = nums1.length, n = nums2.length;\n  let lo = 0, hi = m;\n  while (lo <= hi) {\n    const i = Math.floor((lo + hi) / 2);\n    const j = Math.floor((m + n + 1) / 2) - i;\n    const maxLeftA = i === 0 ? -Infinity : nums1[i - 1];\n    const minRightA = i === m ? Infinity : nums1[i];\n    const maxLeftB = j === 0 ? -Infinity : nums2[j - 1];\n    const minRightB = j === n ? Infinity : nums2[j];\n    if (maxLeftA <= minRightB && maxLeftB <= minRightA)\n      return (m + n) % 2 ? Math.max(maxLeftA, maxLeftB) : (Math.max(maxLeftA, maxLeftB) + Math.min(minRightA, minRightB)) / 2;\n    else if (maxLeftA > minRightB) hi = i - 1; else lo = i + 1;\n  }\n}` },
  { q: "Implement a trie (prefix tree) with insert, search, and startsWith operations.", difficulty: "medium", bf: `class Trie {\n  constructor() { this.words = new Set(); }\n  insert(word) { this.words.add(word); }\n  search(word) { return this.words.has(word); }\n  startsWith(prefix) { return [...this.words].some(w => w.startsWith(prefix)); }\n}`, opt: `class TrieNode { constructor() { this.children = {}; this.isEnd = false; } }\nclass Trie {\n  constructor() { this.root = new TrieNode(); }\n  insert(word) {\n    let node = this.root;\n    for (const c of word) { if (!node.children[c]) node.children[c] = new TrieNode(); node = node.children[c]; }\n    node.isEnd = true;\n  }\n  search(word) {\n    let node = this.root;\n    for (const c of word) { if (!node.children[c]) return false; node = node.children[c]; }\n    return node.isEnd;\n  }\n  startsWith(prefix) {\n    let node = this.root;\n    for (const c of prefix) { if (!node.children[c]) return false; node = node.children[c]; }\n    return true;\n  }\n}` },
  { q: "Design an elevator system for a multi-story building.", difficulty: "hard", bf: `class Elevator {\n  constructor() { this.currentFloor = 0; this.requests = []; }\n  addRequest(floor) { this.requests.push(floor); this.requests.sort((a,b) => a - b); }\n  process() { while (this.requests.length) { const f = this.requests.shift(); this.moveTo(f); } }\n  moveTo(floor) { this.currentFloor = floor; }\n}`, opt: `class Elevator {\n  constructor(id, totalFloors) { this.id = id; this.currentFloor = 0; this.direction = 'idle'; this.upQueue = new Set(); this.downQueue = new Set(); this.totalFloors = totalFloors; }\n  addRequest(floor) {\n    if (floor > this.currentFloor) this.upQueue.add(floor);\n    else if (floor < this.currentFloor) this.downQueue.add(floor);\n    this.updateDirection();\n  }\n  updateDirection() {\n    if (this.direction === 'up' && this.upQueue.size === 0) this.direction = this.downQueue.size > 0 ? 'down' : 'idle';\n    else if (this.direction === 'down' && this.downQueue.size === 0) this.direction = this.upQueue.size > 0 ? 'up' : 'idle';\n    else if (this.direction === 'idle') this.direction = this.upQueue.size > 0 ? 'up' : this.downQueue.size > 0 ? 'down' : 'idle';\n  }\n}` },
  { q: "Find the kth largest element in an unsorted array.", difficulty: "medium", bf: `function findKthLargest(nums, k) {\n  return nums.sort((a, b) => b - a)[k - 1];\n}`, opt: `function findKthLargest(nums, k) {\n  const minHeap = [];\n  for (const num of nums) {\n    minHeap.push(num); minHeap.sort((a, b) => a - b);\n    if (minHeap.length > k) minHeap.shift();\n  }\n  return minHeap[0];\n}` },
  { q: "Implement a task scheduler that rate-limits task execution.", difficulty: "hard", bf: `function leastInterval(tasks, n) {\n  const freq = {};\n  for (const t of tasks) freq[t] = (freq[t] || 0) + 1;\n  const sorted = Object.values(freq).sort((a, b) => b - a);\n  let intervals = 0;\n  while (sorted[0] > 0) {\n    for (let i = 0; i <= n; i++) {\n      if (sorted[0] === 0) break;\n      if (i < sorted.length && sorted[i] > 0) sorted[i]--;\n      intervals++;\n    }\n    sorted.sort((a, b) => b - a);\n  }\n  return intervals;\n}`, opt: `function leastInterval(tasks, n) {\n  const freq = {};\n  for (const t of tasks) freq[t] = (freq[t] || 0) + 1;\n  const maxFreq = Math.max(...Object.values(freq));\n  const maxCount = Object.values(freq).filter(f => f === maxFreq).length;\n  return Math.max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount);\n}` },
  { q: "Implement a concurrent task runner with a limit on parallel executions.", difficulty: "hard", bf: `class TaskRunner {\n  constructor(limit) { this.limit = limit; this.running = 0; this.queue = []; }\n  async add(task) {\n    while (this.running >= this.limit) await new Promise(r => setTimeout(r, 10));\n    this.running++;\n    try { await task(); } finally { this.running--; if (this.queue.length) this.queue.shift()(); }\n  }\n}`, opt: `class TaskRunner {\n  constructor(limit) { this.limit = limit; this.running = 0; this.queue = []; }\n  add(task) {\n    return new Promise((resolve, reject) => {\n      const run = async () => {\n        this.running++;\n        try { resolve(await task()); } catch(e) { reject(e); }\n        finally { this.running--; if (this.queue.length) this.queue.shift()(); }\n      };\n      if (this.running < this.limit) run(); else this.queue.push(run);\n    });\n  }\n}` },
  { q: "Implement a simple regex matcher that supports . and *.", difficulty: "hard", bf: `function isMatch(s, p) {\n  function match(i, j) {\n    if (j === p.length) return i === s.length;\n    const firstMatch = i < s.length && (p[j] === '.' || s[i] === p[j]);\n    if (j + 1 < p.length && p[j + 1] === '*')\n      return match(i, j + 2) || (firstMatch && match(i + 1, j));\n    return firstMatch && match(i + 1, j + 1);\n  }\n  return match(0, 0);\n}`, opt: `function isMatch(s, p) {\n  const dp = Array(s.length + 1).fill(null).map(() => Array(p.length + 1).fill(false));\n  dp[0][0] = true;\n  for (let j = 1; j <= p.length; j++)\n    if (p[j - 1] === '*') dp[0][j] = dp[0][j - 2];\n  for (let i = 1; i <= s.length; i++) {\n    for (let j = 1; j <= p.length; j++) {\n      if (p[j - 1] === '*') dp[i][j] = dp[i][j - 2] || (p[j - 2] === '.' || p[j - 2] === s[i - 1]) && dp[i - 1][j];\n      else dp[i][j] = (p[j - 1] === '.' || p[j - 1] === s[i - 1]) && dp[i - 1][j - 1];\n    }\n  }\n  return dp[s.length][p.length];\n}` },
  { q: "Find the shortest path in a weighted graph using Dijkstra's algorithm.", difficulty: "hard", bf: `function dijkstra(graph, start) {\n  const dist = {}; for (const v in graph) dist[v] = Infinity; dist[start] = 0;\n  const visited = new Set();\n  while (visited.size < Object.keys(graph).length) {\n    let u = null;\n    for (const v in graph) if (!visited.has(v) && (u === null || dist[v] < dist[u])) u = v;\n    if (u === null || dist[u] === Infinity) break;\n    visited.add(u);\n    for (const [v, w] of graph[u]) dist[v] = Math.min(dist[v], dist[u] + w);\n  }\n  return dist;\n}`, opt: `function dijkstra(graph, start) {\n  const dist = {}; for (const v in graph) dist[v] = Infinity; dist[start] = 0;\n  const pq = [[0, start]];\n  while (pq.length) {\n    pq.sort((a, b) => a[0] - b[0]);\n    const [d, u] = pq.shift();\n    if (d > dist[u]) continue;\n    for (const [v, w] of graph[u]) {\n      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; pq.push([dist[v], v]); }\n    }\n  }\n  return dist;\n}` },
  { q: "Implement a producer-consumer pattern with bounded buffer.", difficulty: "hard", bf: `class BoundedBuffer {\n  constructor(capacity) { this.buffer = []; this.capacity = capacity; }\n  produce(item) { while (this.buffer.length >= this.capacity) {} this.buffer.push(item); }\n  consume() { while (this.buffer.length === 0) {} return this.buffer.shift(); }\n}`, opt: `class BoundedBuffer {\n  constructor(capacity) { this.buffer = []; this.capacity = capacity; this Mutex = { lock: false };\n    this.notFull = () => true; this.isNotEmpty = () => true; }\n  async produce(item) {\n    while (this.buffer.length >= this.capacity) await new Promise(r => setTimeout(r, 1));\n    this.buffer.push(item);\n  }\n  async consume() {\n    while (this.buffer.length === 0) await new Promise(r => setTimeout(r, 1));\n    return this.buffer.shift();\n  }\n}` },
  { q: "Design a news feed ranking system.", difficulty: "hard", bf: `class NewsFeed {\n  constructor() { this.posts = []; }\n  addPost(post) { this.posts.push(post); }\n  getFeed(userId) { return this.posts.sort((a, b) => b.timestamp - a.timestamp).slice(0, 50); }\n}`, opt: `class NewsFeed {\n  constructor() { this.posts = []; this.userInterests = new Map(); }\n  addPost(post) { this.posts.push(post); }\n  setUserInterests(userId, interests) { this.userInterests.set(userId, interests); }\n  scorePost(post, userId) {\n    const interests = this.userInteractions.get(userId) || [];\n    const relevance = post.tags.filter(t => interests.includes(t)).length / Math.max(interests.length, 1);\n    const recency = 1 / (1 + (Date.now() - post.timestamp) / 3600000);\n    return relevance * 0.6 + recency * 0.3 + (post.likes / 1000) * 0.1;\n  }\n  getFeed(userId) { return this.posts.map(p => ({ post: p, score: this.scorePost(p, userId) })).sort((a, b) => b.score - a.score).slice(0, 50).map(e => e.post); }\n}` },
  { q: "Implement a thread-safe singleton pattern.", difficulty: "medium", bf: `let instance = null;\nclass Singleton {\n  constructor() { if (instance) return instance; instance = this; }\n}`, opt: `class Singleton {\n  static #instance = null;\n  static getInstance() {\n    if (!Singleton.#instance) Singleton.#instance = new Singleton();\n    return Singleton.#instance;\n  }\n  constructor() {\n    if (Singleton.#instance) throw new Error('Use Singleton.getInstance()');\n  }\n}` },
  { q: "Find the longest increasing subsequence in an array.", difficulty: "medium", bf: `function lengthOfLIS(nums) {\n  const dp = Array(nums.length).fill(1);\n  for (let i = 1; i < nums.length; i++)\n    for (let j = 0; j < i; j++)\n      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);\n  return Math.max(...dp);\n}`, opt: `function lengthOfLIS(nums) {\n  const tails = [];\n  for (const num of nums) {\n    let lo = 0, hi = tails.length;\n    while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] < num) lo = mid + 1; else hi = mid; }\n    tails[lo] = num;\n  }\n  return tails.length;\n}` },
  { q: "Implement a min stack that supports push, pop, top, and getMin in O(1).", difficulty: "medium", bf: "class MinStack {\n  constructor() { this.stack = []; }\n  push(val) { this.stack.push(val); }\n  pop() { return this.stack.pop(); }\n  top() { return this.stack[this.stack.length - 1]; }\n  getMin() { return Math.min(...this.stack); }\n}", opt: "class MinStack {\n  constructor() { this.stack = []; this.minStack = []; }\n  push(val) { this.stack.push(val); if (!this.minStack.length || val <= this.minStack[this.minStack.length - 1]) this.minStack.push(val); }\n  pop() { const val = this.stack.pop(); if (val === this.minStack[this.minStack.length - 1]) this.minStack.pop(); return val; }\n  top() { return this.stack[this.stack.length - 1]; }\n  getMin() { return this.minStack[this.minStack.length - 1]; }\n}" },
  { q: "Given a matrix of 0s and 1s, find the largest rectangle containing only 1s.", difficulty: "hard", bf: "function maximalRectangle(matrix) {\n  if (!matrix.length) return 0;\n  let maxArea = 0;\n  for (let i = 0; i < matrix.length; i++)\n    for (let j = 0; j < matrix[0].length; j++) {\n      let minH = Infinity;\n      for (let k = j; k < matrix[0].length && matrix[i][k] === '1'; k++) {\n        minH = Math.min(minH, parseInt(matrix[i][k]));\n        maxArea = Math.max(maxArea, minH * (k - j + 1));\n      }\n    }\n  return maxArea;\n}", opt: "function maximalRectangle(matrix) {\n  if (!matrix.length) return 0;\n  const heights = Array(matrix[0].length + 1).fill(0);\n  let maxArea = 0;\n  for (const row of matrix) {\n    for (let i = 0; i < row.length; i++) heights[i] = row[i] === '1' ? heights[i] + 1 : 0;\n    const stack = [];\n    for (let i = 0; i < heights.length; i++) {\n      while (stack.length && heights[i] < heights[stack[stack.length - 1]]) {\n        const h = heights[stack.pop()];\n        const w = stack.length ? i - stack[stack.length - 1] - 1 : i;\n        maxArea = Math.max(maxArea, h * w);\n      }\n      stack.push(i);\n    }\n  }\n  return maxArea;\n}" },
  { q: "Design a game of Tic-Tac-Toe that can handle large boards.", difficulty: "hard", bf: "class TicTacToe {\n  constructor(n) { this.board = Array(n).fill(null).map(() => Array(n).fill(0)); this.n = n; }\n  move(row, col, player) {\n    this.board[row][col] = player;\n    if (this.checkWin(row, col, player)) return player;\n    return 0;\n  }\n  checkWin(r, c, p) {\n    const n = this.n;\n    if (this.board[r].every(v => v === p)) return true;\n    if (this.board.every(row => row[c] === p)) return true;\n    if (r === c && this.board.every((row, i) => row[i] === p)) return true;\n    if (r + c === n - 1 && this.board.every((row, i) => row[n - 1 - i] === p)) return true;\n    return false;\n  }\n}", opt: "class TicTacToe {\n  constructor(n) { this.n = n; this.rows = Array(n).fill(0); this.cols = Array(n).fill(0); this.diag = 0; this.antiDiag = 0; }\n  move(row, col, player) {\n    const n = this.n, p = player === 1 ? 1 : -1;\n    this.rows[row] += p; this.cols[col] += p;\n    if (row === col) this.diag += p;\n    if (row + col === n - 1) this.antiDiag += p;\n    if (Math.abs(this.rows[row]) === n || Math.abs(this.cols[col]) === n || Math.abs(this.diag) === n || Math.abs(this.antiDiag) === n) return player;\n    return 0;\n  }\n}" },
  { q: "Implement a function to serialize and deserialize a binary tree.", difficulty: "hard", bf: "function serialize(root) {\n  if (!root) return 'null';\n  return root.val + ',' + serialize(root.left) + ',' + serialize(root.right);\n}\nfunction deserialize(data) {\n  const nodes = data.split(',');\n  function build() {\n    const val = nodes.shift();\n    if (val === 'null') return null;\n    const node = new TreeNode(parseInt(val));\n    node.left = build(); node.right = build();\n    return node;\n  }\n  return build();\n}", opt: "function serialize(root) {\n  const result = [];\n  function dfs(node) {\n    if (!node) { result.push('null'); return; }\n    result.push(String(node.val));\n    dfs(node.left); dfs(node.right);\n  }\n  dfs(root);\n  return result.join(',');\n}\nfunction deserialize(data) {\n  const nodes = data.split(','); let idx = 0;\n  function dfs() {\n    if (nodes[idx] === 'null') { idx++; return null; }\n    const node = new TreeNode(parseInt(nodes[idx++]));\n    node.left = dfs(); node.right = dfs();\n    return node;\n  }\n  return dfs();\n}" },
  { q: "Find the kth smallest element in a BST.", difficulty: "medium", bf: "function kthSmallest(root, k) {\n  const inorder = [];\n  function traverse(node) {\n    if (!node) return;\n    traverse(node.left); inorder.push(node.val); traverse(node.right);\n  }\n  traverse(root);\n  return inorder[k - 1];\n}", opt: "function kthSmallest(root, k) {\n  let count = 0, result = 0;\n  function traverse(node) {\n    if (!node || count >= k) return;\n    traverse(node.left);\n    count++;\n    if (count === k) { result = node.val; return; }\n    traverse(node.right);\n  }\n  traverse(root);\n  return result;\n}" },
  { q: "Design a parking lot system.", difficulty: "hard", bf: "class ParkingLot {\n  constructor(spots) { this.spots = Array(spots).fill(false); }\n  park() { const idx = this.spots.indexOf(false); if (idx !== -1) { this.spots[idx] = true; return idx; } return -1; }\n  leave(spot) { this.spots[spot] = false; }\n}", opt: "class ParkingLot {\n  constructor(floors, spotsPerFloor) { this.floors = floors; this.spots = spotsPerFloor; this.lot = Array(floors * spotsPerFloor).fill(0); this.available = new Set(Array.from({length: floors * spotsPerFloor}, (_, i) => i)); }\n  park() { const spot = this.available.values().next().value; if (spot !== undefined) { this.available.delete(spot); return { floor: Math.floor(spot / this.spots), spot: spot % this.spots }; } return null; }\n  leave(floor, spot) { const idx = floor * this.spots + spot; this.lot[idx] = 0; this.available.add(idx); }\n}" },
  { q: "Implement a text editor with undo/redo functionality.", difficulty: "hard", bf: "class TextEditor {\n  constructor() { this.content = ''; this.history = ['']; this.pos = 0; }\n  type(text) { this.content += text; this.history.push(this.content); this.pos = this.history.length - 1; }\n  undo() { if (this.pos > 0) { this.pos--; this.content = this.history[this.pos]; } }\n  redo() { if (this.pos < this.history.length - 1) { this.pos++; this.content = this.history[this.pos]; } }\n}", opt: "class TextEditor {\n  constructor() { this.content = ''; this.undoStack = []; this.redoStack = []; }\n  type(text) { this.undoStack.push(this.content); this.content += text; this.redoStack = []; }\n  undo() { if (this.undoStack.length) { this.redoStack.push(this.content); this.content = this.undoStack.pop(); } }\n  redo() { if (this.redoStack.length) { this.undoStack.push(this.content); this.content = this.redoStack.pop(); } }\n}" },
  { q: "Find the first missing positive integer in an unsorted array.", difficulty: "hard", bf: "function firstMissingPositive(nums) {\n  let i = 1;\n  while (nums.includes(i)) i++;\n  return i;\n}", opt: "function firstMissingPositive(nums) {\n  const n = nums.length;\n  for (let i = 0; i < n; i++) {\n    while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {\n      [nums[nums[i] - 1], nums[i]] = [nums[i], nums[nums[i] - 1]];\n    }\n  }\n  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;\n  return n + 1;\n}" },
  { q: "Implement an autocomplete system using a trie.", difficulty: "hard", bf: "class Autocomplete {\n  constructor(words) { this.words = words; }\n  search(prefix) { return this.words.filter(w => w.startsWith(prefix)).sort().slice(0, 3); }\n}", opt: "class TrieNode { constructor() { this.children = {}; this.isEnd = false; } }\nclass Autocomplete {\n  constructor() { this.root = new TrieNode(); }\n  insert(word) {\n    let node = this.root;\n    for (const c of word) { if (!node.children[c]) node.children[c] = new TrieNode(); node = node.children[c]; }\n    node.isEnd = true;\n  }\n  search(prefix) {\n    let node = this.root;\n    for (const c of prefix) { if (!node.children[c]) return []; node = node.children[c]; }\n    const results = [];\n    function dfs(n, path) {\n      if (results.length >= 3) return;\n      if (n.isEnd) results.push(path);\n      for (const [c, child] of Object.entries(n.children)) dfs(child, path + c);\n    }\n    dfs(node, prefix);\n    return results;\n  }\n}" },
  { q: "Design a URL-based file storage system.", difficulty: "hard", bf: "class FileStore {\n  constructor() { this.files = new Map(); this.counter = 0; }\n  upload(buffer) { const id = String(++this.counter); this.files.set(id, buffer); return id; }\n  download(id) { return this.files.get(id); }\n}", opt: "class FileStore {\n  constructor() { this.files = new Map(); this.counter = 0; this.chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; }\n  upload(buffer, ext = 'bin') {\n    const id = this.generateId();\n    const shard = id.charCodeAt(0) % 16;\n    this.files.set(`${shard}/${id}.${ext}`, buffer);\n    return `/${shard}/${id}.${ext}`;\n  }\n  download(url) { return this.files.get(url.slice(1)); }\n  generateId() {\n    let id = ''; for (let i = 0; i < 12; i++) id += this.chars[Math.floor(Math.random() * 62)];\n    return id + '-' + Date.now().toString(36);\n  }\n}" },
  { q: "Implement a priority queue from scratch.", difficulty: "medium", bf: "class PriorityQueue {\n  constructor() { this.queue = []; }\n  enqueue(val, priority) { this.queue.push({ val, priority }); this.queue.sort((a, b) => a.priority - b.priority); }\n  dequeue() { return this.queue.shift()?.val; }\n  peek() { return this.queue[0]?.val; }\n}", opt: "class MinHeap {\n  constructor() { this.heap = []; }\n  push(node) { this.heap.push(node); this.bubbleUp(this.heap.length - 1); }\n  pop() { const min = this.heap[0]; this.heap[0] = this.heap.pop(); if (this.heap.length) this.sinkDown(0); return min; }\n  bubbleUp(i) { while (i > 0) { const p = (i - 1) >> 1; if (this.heap[p].priority <= this.heap[i].priority) break; [this.heap[p], this.heap[i]] = [this.heap[i], this.heap[p]]; i = p; } }\n  sinkDown(i) { while (true) { let min = i; const l = 2 * i + 1, r = 2 * i + 2; if (l < this.heap.length && this.heap[l].priority < this.heap[min].priority) min = l; if (r < this.heap.length && this.heap[r].priority < this.heap[min].priority) min = r; if (min === i) break; [this.heap[min], this.heap[i]] = [this.heap[i], this.heap[min]]; i = min; } }\n}" },
  { q: "Implement a circular buffer (ring buffer) data structure.", difficulty: "medium", bf: "class CircularBuffer {\n  constructor(capacity) { this.buffer = Array(capacity).fill(null); this.capacity = capacity; this.head = 0; this.size = 0; }\n  write(val) { if (this.size === this.capacity) this.head = (this.head + 1) % this.capacity; else this.size++; this.buffer[(this.head + this.size - 1) % this.capacity] = val; }\n  read() { if (this.size === 0) return null; const val = this.buffer[this.head]; this.head = (this.head + 1) % this.capacity; this.size--; return val; }\n}", opt: "class CircularBuffer {\n  constructor(capacity) { this.buffer = new Array(capacity); this.capacity = capacity; this.head = 0; this.tail = 0; this.size = 0; }\n  write(val) { if (this.size === this.capacity) this.head = (this.head + 1) % this.capacity; else this.size++; this.buffer[this.tail] = val; this.tail = (this.tail + 1) % this.capacity; }\n  read() { if (this.size === 0) return null; const val = this.buffer[this.head]; this.head = (this.head + 1) % this.capacity; this.size--; return val; }\n  isFull() { return this.size === this.capacity; }\n  isEmpty() { return this.size === 0; }\n}" },
  { q: "Find all subsets of a given set of integers.", difficulty: "medium", bf: "function subsets(nums) {\n  const result = [[]];\n  for (const num of nums) {\n    const newSubsets = result.map(sub => [...sub, num]);\n    result.push(...newSubsets);\n  }\n  return result;\n}", opt: "function subsets(nums) {\n  const result = [];\n  function backtrack(start, current) {\n    result.push([...current]);\n    for (let i = start; i < nums.length; i++) {\n      current.push(nums[i]);\n      backtrack(i + 1, current);\n      current.pop();\n    }\n  }\n  backtrack(0, []);\n  return result;\n}" },
]

interface TechQ { q: string; difficulty: DifficultyLevel; answer: string }

const TECHNICAL_QUESTIONS: TechQ[] = [
  { q: "Explain the CAP theorem and its importance in distributed systems.", difficulty: "hard", answer: "CAP theorem states that a distributed system can provide at most two of three guarantees: Consistency, Availability, and Partition Tolerance. Since partitions are inevitable, you must choose between CP and AP." },
  { q: "What is the difference between REST and GraphQL? When would you use each?", difficulty: "medium", answer: "REST uses HTTP methods with fixed endpoints. GraphQL lets clients request exactly the data they need via a single endpoint. Use REST for simple CRUD, GraphQL for complex nested data needs." },
  { q: "How does DNS resolution work from browser to server?", difficulty: "medium", answer: "Browser cache \u2192 OS cache \u2192 Router \u2192 ISP DNS resolver \u2192 Root nameserver \u2192 TLD nameserver \u2192 Authoritative nameserver \u2192 IP returned." },
  { q: "Explain microservices architecture and its trade-offs vs monolith.", difficulty: "medium", answer: "Microservices decompose an application into small, independently deployable services. Benefits: independent scaling, technology diversity. Trade-offs: distributed complexity, network latency, data consistency challenges." },
  { q: "How does garbage collection work in modern programming languages?", difficulty: "hard", answer: "Modern GC uses generational collection: young generation (minor GC) and old generation (major GC). Mark-Sweep-Compact algorithm marks live objects, sweeps dead ones, and compacts memory." },
  { q: "What are the different types of database indexes and when to use each?", difficulty: "medium", answer: "B-Tree: general purpose, range queries. Hash: O(1) lookups, equality only. Bitmap: low cardinality columns. GiST: full-text and geospatial." },
  { q: "Explain the OSI model layers with real-world protocols.", difficulty: "easy", answer: "7. Application (HTTP) 6. Presentation (SSL) 5. Session 4. Transport (TCP, UDP) 3. Network (IP) 2. Data Link (Ethernet) 1. Physical (cables)." },
  { q: "How would you design a real-time chat application?", difficulty: "hard", answer: "WebSocket for persistent connections, message queue (Redis/Kafka) for reliability, database for persistence, load balancer for horizontal scaling. Shard by user ID for 1:1 chats." },
  { q: "What is the difference between SQL and NoSQL databases?", difficulty: "easy", answer: "SQL: structured schema, ACID, joins. NoSQL: flexible schema, BASE, horizontal scaling. Choose SQL for data integrity, NoSQL for scalability." },
  { q: "Explain OOP principles with examples.", difficulty: "easy", answer: "Encapsulation: bundling data and methods. Inheritance: deriving classes. Polymorphism: same interface, different implementations. Abstraction: hiding complexity." },
  { q: "What is the difference between processes and threads?", difficulty: "easy", answer: "Processes are independent execution units with their own memory space. Threads share memory within a process. Context switching between processes is more expensive than between threads." },
  { q: "Explain the concept of virtual memory and how it works.", difficulty: "medium", answer: "Virtual memory maps logical addresses to physical addresses using page tables. When physical memory is full, pages are swapped to disk (swap space). The MMU handles translation with TLB caching." },
  { q: "How does HTTP/2 differ from HTTP/1.1?", difficulty: "medium", answer: "HTTP/2 uses binary framing, multiplexing (multiple streams over one connection), header compression (HPACK), and server push. This eliminates head-of-line blocking at the application layer." },
  { q: "What is eventual consistency and when is it appropriate?", difficulty: "medium", answer: "Eventual consistency guarantees that all replicas will converge to the same state given enough time without new updates. Appropriate for globally distributed systems where availability is prioritized over strong consistency." },
  { q: "Explain the difference between horizontal and vertical scaling.", difficulty: "easy", answer: "Vertical scaling (scale up) adds more resources to a single machine. Horizontal scaling (scale out) adds more machines. Vertical is simpler but has limits; horizontal is more complex but more scalable." },
  { q: "How do you handle distributed transactions across microservices?", difficulty: "hard", answer: "Use Saga pattern (choreography or orchestration), two-phase commit, or eventual consistency with compensating transactions. Sagas are preferred for microservices as they avoid distributed locks." },
  { q: "Explain the concept of database sharding and its strategies.", difficulty: "hard", answer: "Sharding splits a database across multiple servers. Strategies: range-based (by ID ranges), hash-based (consistent hashing), geographic (by region). Challenges: cross-shard queries, rebalancing, joins." },
  { q: "What are WebSockets and how do they differ from HTTP polling?", difficulty: "medium", answer: "WebSockets maintain a persistent, full-duplex connection between client and server. Unlike polling (which repeatedly requests data), WebSockets allow real-time bidirectional communication with lower latency." },
  { q: "Explain the concept of CQRS and when to use it.", difficulty: "hard", answer: "Command Query Responsibility Segregation separates read and write models. Use when read and write workloads have different scaling needs, or when the read model is optimized differently from the write model." },
  { q: "What is a bloom filter and what are its use cases?", difficulty: "medium", answer: "A probabilistic data structure that tests set membership. May have false positives but no false negatives. Used in databases to avoid unnecessary disk lookups, in caches, and network routers." },
  { q: "How does a load balancer work? Explain different algorithms.", difficulty: "medium", answer: "Load balancers distribute incoming traffic across servers. Algorithms: Round Robin, Least Connections, IP Hash, Weighted Round Robin, Least Response Time. Can operate at L4 (transport) or L7 (application)." },
  { q: "Explain the CAP theorem in the context of real systems.", difficulty: "hard", answer: "CP systems (MongoDB, HBase) sacrifice availability during partitions. AP systems (Cassandra, DynamoDB) sacrifice consistency. CA systems (PostgreSQL) don't handle partitions. Most modern distributed systems are AP with eventual consistency." },
  { q: "What is the difference between ACID and BASE properties?", difficulty: "medium", answer: "ACID: Atomicity, Consistency, Isolation, Durability \u2014 guarantees for transactional systems. BASE: Basically Available, Soft state, Eventually consistent \u2014 model for distributed systems prioritizing availability." },
  { q: "How would you design a URL shortener at scale?", difficulty: "hard", answer: "Use base62 encoding of auto-incrementing IDs or hash functions. Store mappings in a distributed database. Add caching (Redis) for hot URLs. Use analytics for click tracking. Consider geographic distribution." },
  { q: "Explain the difference between concurrency and parallelism.", difficulty: "easy", answer: "Concurrency is dealing with multiple things at once (interleaved execution). Parallelism is doing multiple things at once (simultaneous execution). A single-core CPU can handle concurrency but not parallelism." },
]

interface HRQ { q: string; difficulty: DifficultyLevel; answer: string }

const HR_QUESTIONS: HRQ[] = [
  { q: "Tell me about yourself and why you're interested in this role.", difficulty: "easy", answer: "Structure: Present (current role + achievements) \u2192 Past (relevant experience) \u2192 Future (why this role). Keep to 2-3 minutes." },
  { q: "Where do you see yourself in 5 years?", difficulty: "easy", answer: "Focus on growth within the company: mastering your role, taking leadership, mentoring others. Show ambition aligned with company trajectory." },
  { q: "Why should we hire you over other candidates?", difficulty: "medium", answer: "Highlight unique combination of skills + domain knowledge + cultural alignment. Give concrete achievements with metrics." },
  { q: "What are your salary expectations?", difficulty: "medium", answer: "Research market rates. Give a range rather than a fixed number. Mention total compensation including equity and benefits." },
  { q: "Why do you want to leave your current company?", difficulty: "medium", answer: "Focus on growth rather than complaints. Mention new challenges, opportunities to scale impact, or alignment with company mission." },
  { q: "Tell me about a time you had a disagreement with a manager.", difficulty: "hard", answer: "Use STAR: Situation, Task, Action (data-driven compromise), Result (mutual understanding). Show respect and professionalism." },
  { q: "How do you handle constructive criticism?", difficulty: "easy", answer: "Show growth mindset: thank the person, reflect, create action plan, follow up. Give a specific example of improvement." },
  { q: "What's your biggest weakness and how are you working on it?", difficulty: "medium", answer: "Choose a real but non-critical weakness. Show self-awareness and concrete improvement steps. Example: public speaking \u2192 Toastmasters." },
  { q: "How do you prioritize your work when you have multiple deadlines?", difficulty: "medium", answer: "Discuss prioritization frameworks (Eisenhower Matrix, MoSCoW). Give an example of managing competing deadlines with specific tools." },
  { q: "Tell me about a time you went above and beyond for a project.", difficulty: "medium", answer: "Use STAR. Choose an example where you exceeded expectations. Quantify the impact with metrics." },
  { q: "How do you handle working with difficult team members?", difficulty: "medium", answer: "Focus on empathy, active listening, and finding common ground. Give a specific example of resolving a interpersonal challenge." },
  { q: "What motivates you at work?", difficulty: "easy", answer: "Talk about challenging problems, impact on users, learning opportunities, and team collaboration. Be authentic." },
  { q: "Describe your ideal work environment.", difficulty: "easy", answer: "Align with the company's culture. Mention collaboration, innovation, and growth opportunities. Avoid negatives about past employers." },
  { q: "How do you stay updated with industry trends?", difficulty: "easy", answer: "Mention blogs, podcasts, conferences, online courses, open-source contributions, and community involvement." },
  { q: "Tell me about a mistake you made at work and how you handled it.", difficulty: "hard", answer: "Be honest about the mistake. Focus on: what happened, immediate action taken, how you fixed it, and preventive measures for the future." },
  { q: "How do you handle ambiguity in project requirements?", difficulty: "medium", answer: "Discuss asking clarifying questions, creating prototypes, iterative development, and regular check-ins with stakeholders." },
  { q: "Why are you interested in our company specifically?", difficulty: "medium", answer: "Research the company's mission, recent projects, culture, and values. Connect your goals with theirs. Be specific, not generic." },
  { q: "How do you handle working under pressure?", difficulty: "medium", answer: "Give a specific example. Discuss prioritization, staying calm, breaking tasks into smaller chunks, and clear communication." },
  { q: "What questions do you have for us?", difficulty: "easy", answer: "Ask about team structure, growth opportunities, tech stack decisions, company culture, and challenges the team is facing." },
  { q: "Describe a time you had to learn a new skill quickly.", difficulty: "medium", answer: "Discuss the learning process, resources used, timeline, and how you applied the knowledge. Show adaptability." },
]

interface BehaviorQ { q: string; difficulty: DifficultyLevel; answer: string; topic: string }

const BEHAVIORAL_QUESTIONS: BehaviorQ[] = [
  { q: "Tell me about a time you led a team through a difficult project.", difficulty: "medium", answer: "STAR: tight deadline, broke down work, delegated based on strengths, daily standups. Delivered early, team morale high.", topic: "leadership" },
  { q: "Describe a conflict you resolved within your team.", difficulty: "medium", answer: "Two developers disagreed on tech stack. Facilitated meeting, data-driven decision. Team felt heard, better outcome.", topic: "conflict" },
  { q: "Tell me about a time you failed and what you learned.", difficulty: "hard", answer: "Deployed without sufficient testing. Learned: thorough testing, code reviews, staging environments. Failure rate dropped 80%.", topic: "failure" },
  { q: "Describe a situation where you had to work under pressure.", difficulty: "medium", answer: "Critical production outage during peak hours. Stayed calm, triaged, communicated timeline, coordinated fix. Better monitoring afterward.", topic: "pressure" },
  { q: "Give an example of a time you took ownership beyond your role.", difficulty: "easy", answer: "Noticed outdated docs. Created comprehensive docs, recorded videos, set up wiki. New team members onboarded 50% faster.", topic: "ownership" },
  { q: "Tell me about a time you had to adapt to a major change.", difficulty: "medium", answer: "Monolith to microservices migration. Volunteered to learn, led team migration. Emphasize adaptability and continuous learning.", topic: "adaptability" },
  { q: "Describe a situation where you made a difficult decision.", difficulty: "hard", answer: "Ship on time with tech debt vs delay for quality. Phased approach: core features on time, tech debt scheduled. Data-driven.", topic: "decision-making" },
  { q: "Tell me about your most significant achievement.", difficulty: "easy", answer: "Architected system reducing processing time by 70%, saved $2M annually. Led team of 5, coordinated across 3 departments.", topic: "success" },
  { q: "Describe a time you received critical feedback.", difficulty: "medium", answer: "Manager noted my presentations were too technical for non-technical stakeholders. Practiced simplifying, got positive feedback next time.", topic: "communication" },
  { q: "Tell me about a time you had to persuade someone to see things your way.", difficulty: "medium", answer: "Used data and prototypes to convince team to adopt new testing framework. Showed 40% reduction in bugs. Team adopted it.", topic: "leadership" },
  { q: "Give an example of when you showed initiative.", difficulty: "easy", answer: "Identified a recurring bug pattern, created an automated monitoring dashboard before being asked. Prevented future incidents.", topic: "ownership" },
  { q: "Describe a project where you had to collaborate with multiple teams.", difficulty: "medium", answer: "Cross-team API integration project. Established shared documentation, weekly syncs, and clear ownership. Delivered on time.", topic: "teamwork" },
  { q: "Tell me about a time you had to make a decision with incomplete information.", difficulty: "hard", answer: "Production issue during Black Friday. Made best decision with available data, documented assumptions, iterated as more info came in.", topic: "decision-making" },
  { q: "Describe a situation where you helped a colleague improve.", difficulty: "easy", answer: "Mentored a junior developer through code reviews and pair programming. Their productivity increased significantly over 3 months.", topic: "teamwork" },
  { q: "Tell me about a time you disagreed with a company policy.", difficulty: "hard", answer: "Disagreed with mandatory overtime policy. Presented data on burnout and productivity. Policy was revised to focus on outcomes.", topic: "communication" },
  { q: "Give an example of when you had to manage competing priorities.", difficulty: "medium", answer: "Two high-priority projects with the same deadline. Negotiated scope, created shared resource plan, delivered both on time.", topic: "pressure" },
  { q: "Describe a time you turned a negative situation into a positive one.", difficulty: "medium", answer: "Client unhappy with feature delays. Proactive communication, delivered extra features, client became our biggest advocate.", topic: "adaptability" },
  { q: "Tell me about a time you had to learn something completely new for a project.", difficulty: "medium", answer: "Asked to work with Kubernetes despite no experience. Completed certification in 2 weeks, successfully deployed microservices.", topic: "adaptability" },
  { q: "Describe a situation where you had to say no to your manager.", difficulty: "hard", answer: "Manager asked for unrealistic deadline. Presented technical analysis of effort required, proposed alternative timeline. Was respected.", topic: "communication" },
  { q: "Tell me about a time you improved a process or workflow.", difficulty: "easy", answer: "Automated manual testing process, reducing regression testing from 2 days to 2 hours. Team could focus on feature development.", topic: "ownership" },
]

interface ResumeQ { q: string; difficulty: DifficultyLevel; answer: string; tech: string }

const RESUME_QUESTIONS: ResumeQ[] = [
  { q: "Can you walk me through your most recent project and the technical challenges you faced?", difficulty: "medium", answer: "Describe goal, role, technologies, challenges. Focus on one challenge: problem, solution, alternatives, outcome with metrics.", tech: "general" },
  { q: "Why did you choose React over other frontend frameworks for this project?", difficulty: "medium", answer: "Evaluate: team expertise, reusability, ecosystem, performance. React's virtual DOM was ideal. Large ecosystem accelerated development.", tech: "react" },
  { q: "How did you handle state management in your application?", difficulty: "medium", answer: "Context for theme/auth, Zustand for global state, React Query for server state. Avoided prop drilling while keeping concerns separated.", tech: "react" },
  { q: "Explain the database schema you designed and why.", difficulty: "hard", answer: "ER diagram \u2192 normalized to 3NF \u2192 denormalized for reads. Composite indexes for frequent queries. Discuss tradeoffs.", tech: "database" },
  { q: "How did you ensure the security of your application?", difficulty: "medium", answer: "HTTPS, input validation, parameterized queries, CSRF tokens, XSS prevention, rate limiting, JWT + refresh tokens, RBAC.", tech: "security" },
  { q: "Describe your CI/CD pipeline and deployment strategy.", difficulty: "medium", answer: "GitHub Actions: lint \u2192 test \u2192 build \u2192 dockerize. Blue-green deployment on Kubernetes. Terraform for IaC.", tech: "devops" },
  { q: "How did you optimize the performance of your application?", difficulty: "medium", answer: "Frontend: code splitting, lazy loading. Backend: indexing, caching (Redis), connection pooling. Measured with Lighthouse.", tech: "performance" },
  { q: "What testing strategy did you follow for this project?", difficulty: "medium", answer: "Test pyramid: unit (Jest), integration (React Testing Library), E2E (Playwright). 85% coverage. Snapshot and accessibility testing.", tech: "testing" },
  { q: "Describe a time you had to debug a complex production issue.", difficulty: "hard", answer: "Systematic approach: reproduce, check logs, isolate, fix, test. Used monitoring tools and discussed rollback strategies.", tech: "general" },
  { q: "How did you handle API versioning in your project?", difficulty: "medium", answer: "URL-based versioning (/v1/, /v2/) for major changes, header-based for minor. Maintained backward compatibility with deprecation notices.", tech: "backend" },
  { q: "Explain how you implemented authentication in your application.", difficulty: "medium", answer: "JWT-based with refresh tokens, OAuth 2.0 for social login, role-based access control, secure token storage, session management.", tech: "security" },
  { q: "How did you handle error boundaries and error handling in your React app?", difficulty: "medium", answer: "React Error Boundaries for component errors, try-catch for async operations, global error handler, toast notifications for user feedback.", tech: "react" },
]

// ─── Template-Based Dynamic Question Generation ─────────────────────────────

interface CodingTemplate {
  q: string
  difficulty: DifficultyLevel
  bfCode: string
  optCode: string
  answerBase: string
}

const CODING_TEMPLATES: CodingTemplate[] = [
  { q: "Find the missing number in an array of 1 to N.", difficulty: "easy", bfCode: "function findMissing(arr, n) {\n  for (let i = 1; i <= n; i++) if (!arr.includes(i)) return i;\n}", optCode: "function findMissing(arr, n) {\n  const expected = n * (n + 1) / 2;\n  return expected - arr.reduce((a, b) => a + b, 0);\n}", answerBase: "Use the sum formula n*(n+1)/2 minus actual sum. O(n) time, O(1) space. XOR approach also works." },
  { q: "Check if a string is a valid palindrome considering only alphanumeric characters.", difficulty: "easy", bfCode: "function isPalindrome(s) {\n  const cleaned = s.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();\n  return cleaned === cleaned.split('').reverse().join('');\n}", optCode: "function isPalindrome(s) {\n  let l = 0, r = s.length - 1;\n  while (l < r) {\n    while (l < r && !s[l].match(/[a-z0-9]/i)) l++;\n    while (l < r && !s[r].match(/[a-z0-9]/i)) r--;\n    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;\n    l++; r--;\n  }\n  return true;\n}", answerBase: "Two-pointer approach comparing characters from both ends, skipping non-alphanumeric characters. O(n) time, O(1) space." },
  { q: "Rotate an array by K positions to the right.", difficulty: "easy", bfCode: "function rotate(arr, k) {\n  k = k % arr.length;\n  for (let i = 0; i < k; i++) { arr.unshift(arr.pop()); }\n  return arr;\n}", optCode: "function rotate(arr, k) {\n  k = k % arr.length;\n  arr.reverse();\n  arr.splice(0, k, ...arr.slice(0, k).reverse());\n  arr.splice(k, arr.length - k, ...arr.slice(k).reverse());\n  return arr;\n}", answerBase: "Three reverses approach: reverse entire array, reverse first K, reverse rest. O(n) time, O(1) space." },
  { q: "Find the duplicate number in an array where elements are 1 to N.", difficulty: "medium", bfCode: "function findDuplicate(arr) {\n  for (let i = 0; i < arr.length; i++)\n    for (let j = i + 1; j < arr.length; j++)\n      if (arr[i] === arr[j]) return arr[i];\n}", optCode: "function findDuplicate(arr) {\n  let slow = arr[0], fast = arr[0];\n  do { slow = arr[slow]; fast = arr[arr[fast]]; } while (slow !== fast);\n  slow = arr[0];\n  while (slow !== fast) { slow = arr[slow]; fast = arr[fast]; }\n  return slow;\n}", answerBase: "Floyd's cycle detection: treat array as linked list where value is next pointer. Find cycle entrance. O(n) time, O(1) space." },
  { q: "Implement a function to compute the power of a number efficiently.", difficulty: "medium", bfCode: "function power(base, exp) {\n  let result = 1;\n  for (let i = 0; i < exp; i++) result *= base;\n  return result;\n}", optCode: "function power(base, exp) {\n  if (exp === 0) return 1;\n  let result = power(base, Math.floor(exp / 2));\n  return exp % 2 ? result * result * base : result * result;\n}", answerBase: "Fast exponentiation using binary exponentiation. O(log n) time by squaring at each step." },
  { q: "Find all permutations of a given string.", difficulty: "medium", bfCode: "function permute(str) {\n  if (str.length <= 1) return [str];\n  const result = [];\n  for (let i = 0; i < str.length; i++) {\n    const rest = str.slice(0, i) + str.slice(i + 1);\n    for (const p of permute(rest)) result.push(str[i] + p);\n  }\n  return result;\n}", optCode: "function permute(str) {\n  const result = [];\n  function backtrack(start) {\n    if (start === str.length) { result.push(str.join('')); return; }\n    for (let i = start; i < str.length; i++) {\n      [str[start], str[i]] = [str[i], str[start]];\n      backtrack(start + 1);\n      [str[start], str[i]] = [str[i], str[start]];\n    }\n  }\n  backtrack(0);\n  return result;\n}", answerBase: "Backtracking: fix one character at each position, recursively permute the rest. O(n*n!) time." },
  { q: "Implement a binary search to find the insertion position in a sorted array.", difficulty: "easy", bfCode: "function searchInsert(nums, target) {\n  for (let i = 0; i < nums.length; i++)\n    if (nums[i] >= target) return i;\n  return nums.length;\n}", optCode: "function searchInsert(nums, target) {\n  let lo = 0, hi = nums.length;\n  while (lo < hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] < target) lo = mid + 1; else hi = mid;\n  }\n  return lo;\n}", answerBase: "Standard binary search variant. If target not found, lo is the insertion point. O(log n) time, O(1) space." },
  { q: "Find the minimum element in a rotated sorted array.", difficulty: "medium", bfCode: "function findMin(nums) {\n  return Math.min(...nums);\n}", optCode: "function findMin(nums) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo < hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;\n  }\n  return nums[lo];\n}", answerBase: "Modified binary search: compare mid with right boundary to determine which half contains the minimum. O(log n) time." },
  { q: "Implement a function to flatten a nested JSON object.", difficulty: "hard", bfCode: "function flatten(obj, prefix = '') {\n  const result = {};\n  for (const key in obj) {\n    const newKey = prefix ? `${prefix}.${key}` : key;\n    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key]))\n      Object.assign(result, flatten(obj[key], newKey));\n    else result[newKey] = obj[key];\n  }\n  return result;\n}", optCode: "function flatten(obj, prefix = '', result = {}) {\n  for (const key in obj) {\n    const newKey = prefix ? `${prefix}.${key}` : key;\n    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key]))\n      flatten(obj[key], newKey, result);\n    else result[newKey] = obj[key];\n  }\n  return result;\n}", answerBase: "Recursive traversal with dot-notation key building. Handle nested objects by recursing, leaf values by assignment." },
  { q: "Find the longest palindromic substring.", difficulty: "medium", bfCode: "function longestPalindrome(s) {\n  let result = '';\n  for (let i = 0; i < s.length; i++) {\n    for (let j = i; j < s.length; j++) {\n      const sub = s.slice(i, j + 1);\n      if (sub === sub.split('').reverse().join('') && sub.length > result.length) result = sub;\n    }\n  }\n  return result;\n}", optCode: "function longestPalindrome(s) {\n  let start = 0, maxLen = 1;\n  function expand(l, r) {\n    while (l >= 0 && r < s.length && s[l] === s[r]) {\n      if (r - l + 1 > maxLen) { start = l; maxLen = r - l + 1; }\n      l--; r++;\n    }\n  }\n  for (let i = 0; i < s.length; i++) { expand(i, i); expand(i, i + 1); }\n  return s.slice(start, start + maxLen);\n}", answerBase: "Expand around center: for each position, expand outward while characters match. O(n\u00B2) time, O(1) space." },
  { q: "Implement a stack using two queues.", difficulty: "medium", bfCode: "class Stack {\n  constructor() { this.q1 = []; this.q2 = []; }\n  push(val) { this.q2.push(val); while (this.q1.length) this.q2.push(this.q1.shift()); [this.q1, this.q2] = [this.q2, this.q1]; }\n  pop() { return this.q1.shift(); }\n}", optCode: "class Stack {\n  constructor() { this.q = []; }\n  push(val) { this.q.push(val); for (let i = 0; i < this.q.length - 1; i++) this.q.push(this.q.shift()); }\n  pop() { return this.q.shift(); }\n  top() { return this.q[0]; }\n}", answerBase: "After each push, rotate queue so the newest element is at front. Pop removes from front. O(n) push, O(1) pop." },
  { q: "Find the first non-repeating character in a string.", difficulty: "easy", bfCode: "function firstUniqChar(s) {\n  for (let i = 0; i < s.length; i++)\n    if (s.indexOf(s[i]) === s.lastIndexOf(s[i])) return i;\n  return -1;\n}", optCode: "function firstUniqChar(s) {\n  const freq = new Map();\n  for (const c of s) freq.set(c, (freq.get(c) || 0) + 1);\n  for (let i = 0; i < s.length; i++)\n    if (freq.get(s[i]) === 1) return i;\n  return -1;\n}", answerBase: "Two-pass: first pass counts frequencies, second pass finds first with count 1. O(n) time, O(1) space (fixed alphabet)." },
  { q: "Implement a basic calculator that evaluates arithmetic expressions.", difficulty: "hard", bfCode: "function calculate(s) {\n  return eval(s.replace(/\\s/g, ''));\n}", optCode: "function calculate(s) {\n  const stack = []; let num = 0, sign = '+';\n  for (let i = 0; i < s.length; i++) {\n    if (s[i].match(/\\d/)) num = num * 10 + parseInt(s[i]);\n    if (s[i].match(/[+\\-*/]/) || i === s.length - 1) {\n      if (sign === '+') stack.push(num);\n      else if (sign === '-') stack.push(-num);\n      else if (sign === '*') stack.push(stack.pop() * num);\n      else if (sign === '/') stack.push(Math.trunc(stack.pop() / num));\n      sign = s[i]; num = 0;\n    }\n  }\n  return stack.reduce((a, b) => a + b, 0);\n}", answerBase: "Stack-based approach: handle multiplication/division immediately, push addition/subtraction. O(n) time." },
]

interface TechTemplate {
  q: string
  difficulty: DifficultyLevel
  answer: string
}

const TECH_TEMPLATES: TechTemplate[] = [
  { q: "How does a content delivery network (CDN) work and why is it important?", difficulty: "medium", answer: "CDNs cache static content at edge locations worldwide. Requests are routed to the nearest edge server, reducing latency and server load. Important for global applications to ensure fast load times." },
  { q: "Explain the concept of API gateway and its responsibilities.", difficulty: "medium", answer: "API Gateway handles routing, authentication, rate limiting, request transformation, response aggregation, and monitoring. It acts as a single entry point for all client requests in a microservices architecture." },
  { q: "What is eventual consistency and when is it appropriate to use?", difficulty: "medium", answer: "Eventual consistency means all replicas converge to the same state given time without updates. Appropriate when availability is more important than strict consistency, like social media feeds." },
  { q: "Explain the concept of circuit breaker pattern in distributed systems.", difficulty: "hard", answer: "Circuit breaker monitors failures and 'opens' the circuit after a threshold, preventing cascading failures. It periodically allows test requests to check if the service has recovered." },
  { q: "What is the difference between message queuing and event streaming?", difficulty: "medium", answer: "Message queuing (RabbitMQ) is point-to-point, consumed once. Event streaming (Kafka) is publish-subscribe, events are retained and can be replayed. Kafka is better for event sourcing and audit trails." },
  { q: "How does Redis caching improve application performance?", difficulty: "medium", answer: "Redis stores frequently accessed data in memory, avoiding database queries. Use cases: session storage, rate limiting, leaderboards, real-time analytics. Supports pub/sub, streams, and Lua scripts." },
  { q: "Explain the concept of idempotency in API design.", difficulty: "medium", answer: "Idempotent operations produce the same result regardless of how many times they're called. PUT and DELETE are idempotent; POST is not. Important for retry safety in distributed systems." },
  { q: "What are the trade-offs between monolithic and microservices architectures?", difficulty: "hard", answer: "Monolith: simpler deployment, easier debugging, but harder to scale independently. Microservices: independent scaling and deployment, but adds complexity in communication, data consistency, and monitoring." },
  { q: "Explain how OAuth 2.0 authorization flow works.", difficulty: "medium", answer: "Client redirects to auth server \u2192 user authenticates \u2192 auth server returns authorization code \u2192 client exchanges code for access token \u2192 client uses token to access protected resources." },
  { q: "What is the sidecar pattern and when would you use it?", difficulty: "hard", answer: "Sidecar deploys helper components alongside the main application (e.g., Envoy proxy). Used for logging, monitoring, security, and network functions without modifying the application code." },
  { q: "How does WebSocket differ from Server-Sent Events (SSE)?", difficulty: "medium", answer: "WebSocket is bidirectional, full-duplex. SSE is server-to-client only, built on HTTP. Use WebSocket for chat, gaming. Use SSE for notifications, live feeds where client doesn't need to send data frequently." },
  { q: "Explain the concept of database connection pooling.", difficulty: "medium", answer: "Connection pooling maintains a cache of reusable database connections. Instead of creating/destroying connections per request, applications borrow and return connections. Reduces overhead and improves performance." },
  { q: "What is the Strangler Fig pattern in software migration?", difficulty: "hard", answer: "Gradually replace parts of a legacy system by routing new features to a new system while keeping old features in the legacy system. Over time, the legacy system shrinks until it can be retired." },
  { q: "Explain the concept of rate limiting and its algorithms.", difficulty: "medium", answer: "Rate limiting controls the number of requests a client can make. Algorithms: Token Bucket (allows bursts), Fixed Window (simple but has boundary issues), Sliding Window Log (accurate but memory-heavy), Leaky Bucket (smooths bursts)." },
  { q: "What is database replication and when should you use it?", difficulty: "medium", answer: "Replication copies data across multiple servers. Use for: high availability (failover), read scaling (read replicas), geographic distribution (reduce latency). Challenges: replication lag, conflict resolution in multi-master." },
  { q: "Explain the concept of backpressure in distributed systems.", difficulty: "hard", answer: "Backpressure is a feedback mechanism where downstream components signal upstream components to slow down when overwhelmed. Prevents system overload. Used in message queues, stream processing, and network protocols." },
  { q: "How does containerization differ from virtualization?", difficulty: "easy", answer: "Containers share the host OS kernel and are lightweight (MB, seconds to start). VMs include full OS and are heavier (GB, minutes to start). Containers are better for microservices; VMs for isolation." },
  { q: "What is service mesh and why is it used?", difficulty: "hard", answer: "Service mesh (Istio, Linkerd) manages service-to-service communication. Handles: load balancing, encryption, observability, retries, circuit breaking. Transparent to application code via sidecar proxies." },
  { q: "Explain the CAP theorem with examples of real systems.", difficulty: "hard", answer: "CP: MongoDB, HBase \u2014 sacrifice availability during partitions. AP: Cassandra, DynamoDB \u2014 sacrifice consistency. CA: PostgreSQL \u2014 doesn't handle partitions well. Most distributed systems are AP with eventual consistency." },
  { q: "What is a write-ahead log (WAL) and why is it used?", difficulty: "hard", answer: "WAL records all changes before applying them to the database. Used for: crash recovery (ACID compliance), replication (shipping logs to replicas), and point-in-time recovery. PostgreSQL and MySQL use WAL." },
]

interface HRTemplate {
  q: string
  difficulty: DifficultyLevel
  answer: string
}

const HR_TEMPLATES: HRTemplate[] = [
  { q: "How do you handle receiving feedback that you disagree with?", difficulty: "medium", answer: "Listen actively, ask clarifying questions, reflect before responding. Even if you disagree, understand the perspective. Acknowledge valid points and professionally share your viewpoint with evidence." },
  { q: "Describe your approach to learning new technologies.", difficulty: "easy", answer: "Start with official documentation, then hands-on projects. Use online courses for structured learning. Contribute to open source. Teach others to solidify understanding. Stay current through tech blogs and conferences." },
  { q: "How do you ensure work-life balance?", difficulty: "easy", answer: "Set clear boundaries, prioritize tasks effectively, take regular breaks, maintain hobbies outside work. Communicate workload concerns early. Use time management techniques to stay productive during work hours." },
  { q: "Tell me about a time you had to give difficult feedback to a colleague.", difficulty: "medium", answer: "Be specific, focus on behavior not personality, suggest improvements, offer support. Use the SBI model: Situation, Behavior, Impact. Follow up to ensure understanding and improvement." },
  { q: "How do you handle tight deadlines and competing priorities?", difficulty: "medium", answer: "Assess urgency vs importance, communicate with stakeholders about trade-offs, break work into smaller tasks, focus on high-impact items first. Don't hesitate to ask for help or renegotiate deadlines when needed." },
  { q: "What do you do when you don't know the answer to a technical question?", difficulty: "easy", answer: "Be honest about not knowing. Share your approach to finding the answer. Demonstrate problem-solving process. Mention similar experiences where you learned quickly." },
  { q: "How do you handle remote work challenges?", difficulty: "medium", answer: "Maintain structured schedule, over-communicate status, use async communication effectively, create dedicated workspace. Participate in virtual team activities to maintain connection." },
  { q: "Describe your ideal manager.", difficulty: "easy", answer: "Someone who provides clear direction, trusts the team, gives constructive feedback regularly, advocates for the team, and creates an environment where it's safe to take risks and learn from failures." },
  { q: "How do you handle a situation where project requirements change frequently?", difficulty: "medium", answer: "Embrace agile methodology, maintain flexible architecture, write modular code. Communicate impact of changes to stakeholders. Focus on delivering MVP and iterating based on feedback." },
  { q: "Tell me about your experience with cross-functional collaboration.", difficulty: "medium", answer: "Work with designers, PMs, QA, and stakeholders. Emphasize communication, shared goals, and mutual respect. Give specific examples of successful cross-functional projects." },
  { q: "How do you handle a situation where you disagree with a technical decision?", difficulty: "medium", answer: "Present data-driven arguments, propose alternatives, but commit to the team decision once made. After implementation, measure results and use data to inform future decisions." },
  { q: "Describe how you handle a situation where you're blocked on a task.", difficulty: "easy", answer: "First try self-service: docs, stack overflow. Then reach out to teammates. If still blocked, escalate with context. Meanwhile, work on alternative tasks to maintain productivity." },
  { q: "How do you prioritize technical debt vs new features?", difficulty: "medium", answer: "Evaluate business impact vs engineering cost. Use metrics to quantify tech debt impact. Propose incremental improvements alongside features. Get stakeholder buy-in with clear ROI arguments." },
  { q: "What's your approach to mentoring junior developers?", difficulty: "medium", answer: "Regular 1:1s, code reviews with detailed explanations, pair programming sessions, creating learning opportunities. Focus on building their confidence and problem-solving skills, not just giving answers." },
  { q: "How do you handle a situation where a project is at risk of missing its deadline?", difficulty: "medium", answer: "Proactively communicate risks to stakeholders early. Present options: reduce scope, extend timeline, or add resources. Focus on delivering the most critical features first. Document learnings for future projects." },
  { q: "Describe your approach to code reviews.", difficulty: "medium", answer: "Focus on correctness, readability, maintainability, and security. Be constructive, not critical. Suggest improvements with explanations. Approve quickly when code is good. Use automated tools for style checks." },
  { q: "How do you stay motivated during repetitive or mundane tasks?", difficulty: "easy", answer: "Look for opportunities to automate or improve the process. Focus on the bigger picture impact. Break into smaller chunks with mini-rewards. Maintain variety in work when possible." },
  { q: "Tell me about a time you had to work with legacy code.", difficulty: "medium", answer: "Approached systematically: added tests first, understood business logic, made incremental improvements. Documented findings. Refactored carefully with test coverage at each step." },
  { q: "How do you handle multiple interview rounds and negotiations?", difficulty: "medium", answer: "Be transparent about other opportunities. Research market rates thoroughly. Focus on total compensation, not just base salary. Ask about growth opportunities and team culture during interviews." },
  { q: "Describe your communication style with non-technical stakeholders.", difficulty: "medium", answer: "Translate technical concepts into business impact. Use visual aids and analogies. Avoid jargon. Focus on what it means for their goals, not how it works technically. Provide regular progress updates." },
]

interface BehaviorTemplate {
  q: string
  difficulty: DifficultyLevel
  answer: string
  topic: string
}

const BEHAVIOR_TEMPLATES: BehaviorTemplate[] = [
  { q: "Tell me about a time you had to work with a difficult stakeholder.", difficulty: "medium", answer: "Focused on understanding their concerns, found common ground, provided regular updates, adjusted communication style. Result: improved relationship and project success.", topic: "communication" },
  { q: "Describe a situation where you had to make a quick decision without all the facts.", difficulty: "hard", answer: "Gathered available information, consulted key team members, made a reasonable decision, documented assumptions, adjusted as more information became available.", topic: "decision-making" },
  { q: "Tell me about a time you had to balance quality with speed.", difficulty: "medium", answer: "Identified critical path, focused testing on high-risk areas, implemented automated testing, used feature flags for safe deployment. Delivered on time with acceptable quality.", topic: "pressure" },
  { q: "Give an example of when you mentored someone.", difficulty: "easy", answer: "Regular 1:1 sessions, code reviews with detailed feedback, paired programming, creating learning opportunities. Saw measurable improvement in their skills and confidence.", topic: "teamwork" },
  { q: "Describe a time you had to champion a new idea or initiative.", difficulty: "medium", answer: "Built a prototype to demonstrate value, gathered data to support the case, presented to leadership, got buy-in from early adopters, measured results to show impact.", topic: "leadership" },
  { q: "Tell me about a time you had to adapt your communication style.", difficulty: "medium", answer: "Working with non-technical stakeholders required simplifying complex concepts. Used visual aids, avoided jargon, focused on business impact rather than technical details.", topic: "communication" },
  { q: "Describe a situation where you had to recover from a major setback.", difficulty: "hard", answer: "Production deployment caused an outage. Led the incident response, communicated transparently with stakeholders, implemented root cause fixes, improved deployment process. System became more resilient.", topic: "failure" },
  { q: "Give an example of when you had to manage expectations upward.", difficulty: "medium", answer: "Project was at risk of missing deadline. Proactively communicated risks to leadership, presented options with trade-offs, adjusted scope collaboratively. Maintained trust through transparency.", topic: "leadership" },
  { q: "Tell me about a time you improved team efficiency or productivity.", difficulty: "easy", answer: "Identified bottlenecks in our workflow, proposed and implemented new tooling, reduced manual processes through automation. Team velocity increased measurably.", topic: "ownership" },
  { q: "Describe a time you had to work outside your comfort zone.", difficulty: "medium", answer: "Asked to lead a technical design review for a domain I was unfamiliar with. Invested extra time in learning, sought expert guidance, delivered a thorough review. Grew significantly from the experience.", topic: "adaptability" },
]

// ─── Dynamic Question Generation ────────────────────────────────────────────

function generateFromCodingTemplates(count: number): InterviewQuestion[] {
  const result: InterviewQuestion[] = []
  const templates = shuffle(CODING_TEMPLATES)
  for (let i = 0; i < count && i < templates.length; i++) {
    const t = templates[i]
    result.push({
      id: generateId(),
      category: "coding",
      question: t.q,
      difficulty: t.difficulty,
      importance: importanceBadge(),
      answers: makeAnswers(t.answerBase),
      strategy: makeStrategy(["Can you explain the time complexity?", "What if the input size is 10x larger?", "How would you handle edge cases?"]),
      tips: ["Write clean, readable code", "Discuss time and space complexity", "Consider edge cases"],
      codingSolution: makeCodingSolution(t.q, t.bfCode, t.optCode),
      topic: "algorithms",
    })
  }
  return result
}

function generateFromTechTemplates(count: number): InterviewQuestion[] {
  const result: InterviewQuestion[] = []
  const templates = shuffle(TECH_TEMPLATES)
  for (let i = 0; i < count && i < templates.length; i++) {
    const t = templates[i]
    result.push({
      id: generateId(),
      category: "technical",
      question: t.q,
      difficulty: t.difficulty,
      importance: importanceBadge(),
      answers: makeAnswers(t.answer),
      strategy: makeStrategy(["Can you provide a real-world example?", "How would this work at scale?", "What alternatives exist?"]),
      tips: ["Draw diagrams to explain complex systems", "Use real-world analogies", "Discuss tradeoffs"],
    })
  }
  return result
}

function generateFromHRTemplates(count: number): InterviewQuestion[] {
  const result: InterviewQuestion[] = []
  const templates = shuffle(HR_TEMPLATES)
  for (let i = 0; i < count && i < templates.length; i++) {
    const t = templates[i]
    result.push({
      id: generateId(),
      category: "hr",
      question: t.q,
      difficulty: t.difficulty,
      importance: importanceBadge(),
      answers: makeAnswers(t.answer),
      strategy: makeStrategy(["Can you give a specific example?", "How would you handle a similar situation differently?", "What did you learn?"]),
      tips: ["Research the company culture", "Prepare specific examples", "Keep answers concise (2-3 minutes)"],
    })
  }
  return result
}

function generateFromBehaviorTemplates(count: number): InterviewQuestion[] {
  const result: InterviewQuestion[] = []
  const templates = shuffle(BEHAVIOR_TEMPLATES)
  for (let i = 0; i < count && i < templates.length; i++) {
    const t = templates[i]
    result.push({
      id: generateId(),
      category: "behavioral",
      question: t.q,
      difficulty: t.difficulty,
      importance: importanceBadge(),
      answers: makeAnswers(t.answer),
      strategy: makeStrategy(["Can you elaborate on your role?", "How did others react?", "What would you do differently?"]),
      tips: ["Always use STAR method", "Quantify results with metrics", "Focus on YOUR specific contribution"],
    })
  }
  return result
}

function generateFromCodingStatic(count: number, difficulty: DifficultyLevel): InterviewQuestion[] {
  const pool = filterByDifficulty(CODING_QUESTIONS, difficulty)
  const selected = shuffle(pool).slice(0, count)
  return selected.map(q => ({
    id: generateId(),
    category: "coding" as InterviewCategory,
    question: q.q,
    difficulty: q.difficulty,
    importance: importanceBadge(),
    answers: makeAnswers(q.opt),
    strategy: makeStrategy(["Can you explain the time complexity?", "What if the input size is 10x larger?", "How would you handle edge cases?"]),
    tips: ["Write clean, readable code", "Discuss time and space complexity", "Consider edge cases"],
    codingSolution: makeCodingSolution(q.q, q.bf, q.opt),
    topic: "algorithms",
  }))
}

function generateFromTechStatic(count: number, difficulty: DifficultyLevel): InterviewQuestion[] {
  const pool = filterByDifficulty(TECHNICAL_QUESTIONS, difficulty)
  const selected = shuffle(pool).slice(0, count)
  return selected.map(q => ({
    id: generateId(),
    category: "technical" as InterviewCategory,
    question: q.q,
    difficulty: q.difficulty,
    importance: importanceBadge(),
    answers: makeAnswers(q.answer),
    strategy: makeStrategy(["Can you provide a real-world example?", "How would this work at scale?", "What alternatives exist?"]),
    tips: ["Draw diagrams to explain complex systems", "Use real-world analogies", "Discuss tradeoffs"],
  }))
}

function generateFromHRStatic(count: number, difficulty: DifficultyLevel): InterviewQuestion[] {
  const pool = filterByDifficulty(HR_QUESTIONS, difficulty)
  const selected = shuffle(pool).slice(0, count)
  return selected.map(q => ({
    id: generateId(),
    category: "hr" as InterviewCategory,
    question: q.q,
    difficulty: q.difficulty,
    importance: importanceBadge(),
    answers: makeAnswers(q.answer),
    strategy: makeStrategy(["Can you give a specific example?", "How would you handle a similar situation differently?", "What did you learn?"]),
    tips: ["Research the company culture", "Prepare specific examples", "Keep answers concise"],
  }))
}

function generateFromBehaviorStatic(count: number, difficulty: DifficultyLevel): InterviewQuestion[] {
  const pool = filterByDifficulty(BEHAVIORAL_QUESTIONS, difficulty)
  const selected = shuffle(pool).slice(0, count)
  return selected.map(q => ({
    id: generateId(),
    category: "behavioral" as InterviewCategory,
    question: q.q,
    difficulty: q.difficulty,
    importance: importanceBadge(),
    answers: makeAnswers(q.answer),
    strategy: makeStrategy(["Can you elaborate on your role?", "How did others react?", "What would you do differently?"]),
    tips: ["Always use STAR method", "Quantify results with metrics", "Focus on YOUR specific contribution"],
  }))
}

function fillToCount(
  staticQs: InterviewQuestion[],
  dynamicQs: InterviewQuestion[],
  requested: number
): InterviewQuestion[] {
  const combined = deduplicate([...staticQs, ...dynamicQs])
  if (combined.length >= requested) return combined.slice(0, requested)
  return combined
}

// ─── Main Generation Function ───────────────────────────────────────────────

export function generateQuestions(params: {
  category: InterviewCategory
  count: number
  difficulty: DifficultyLevel
  language?: string
  company?: string
  topic?: string
  behavioralTopic?: string
  focus?: string
  resumeData?: ParsedResumeData | null
}): InterviewQuestion[] {
  const { category, count, difficulty, resumeData } = params
  const safeCount = Math.min(Math.max(count, 1), MAX_DYNAMIC_QUESTIONS)
  let result: InterviewQuestion[] = []

  if (category === "coding") {
    const staticQs = generateFromCodingStatic(Math.min(safeCount, CODING_QUESTIONS.length), difficulty)
    const dynamicQs = safeCount > CODING_QUESTIONS.length ? generateFromCodingTemplates(safeCount - staticQs.length) : []
    result = fillToCount(staticQs, dynamicQs, safeCount)
  }

  if (category === "technical") {
    const staticQs = generateFromTechStatic(Math.min(safeCount, TECHNICAL_QUESTIONS.length), difficulty)
    const dynamicQs = safeCount > TECHNICAL_QUESTIONS.length ? generateFromTechTemplates(safeCount - staticQs.length) : []
    result = fillToCount(staticQs, dynamicQs, safeCount)
  }

  if (category === "hr") {
    const staticQs = generateFromHRStatic(Math.min(safeCount, HR_QUESTIONS.length), difficulty)
    const dynamicQs = safeCount > HR_QUESTIONS.length ? generateFromHRTemplates(safeCount - staticQs.length) : []
    result = fillToCount(staticQs, dynamicQs, safeCount)
  }

  if (category === "behavioral") {
    const staticQs = generateFromBehaviorStatic(Math.min(safeCount, BEHAVIORAL_QUESTIONS.length), difficulty)
    const dynamicQs = safeCount > BEHAVIORAL_QUESTIONS.length ? generateFromBehaviorTemplates(safeCount - staticQs.length) : []
    result = fillToCount(staticQs, dynamicQs, safeCount)
  }

  if (category === "resume-based") {
    if (resumeData) {
      const skillQs = resumeData.skills.map(skill => ({
        q: `You listed ${skill} as a skill. Can you explain a real-world project where you applied ${skill}?`,
        difficulty: "medium" as DifficultyLevel,
        answer: `When discussing ${skill}, focus on: 1) Specific project where you used it 2) The problem it solved 3) How you implemented it 4) The outcome with metrics.`,
      }))
      const techQs = resumeData.technologies.map(tech => ({
        q: `You have experience with ${tech}. What specific challenges did you face while working with ${tech} and how did you overcome them?`,
        difficulty: "medium" as DifficultyLevel,
        answer: `When asked about ${tech}, discuss: proficiency level, projects, specific problems solved, best practices learned, and how you stay updated.`,
      }))
      const projectQs = resumeData.projects.map(p => ({
        q: `Tell me in detail about your project "${p.name}". What was your role and what were the key technical decisions?`,
        difficulty: "hard" as DifficultyLevel,
        answer: `For "${p.name}": describe architecture, role, technologies, challenges (especially around ${p.technologies.join(", ")}), and outcomes.`,
      }))
      const pool = shuffle([...skillQs, ...techQs, ...projectQs, ...RESUME_QUESTIONS.map(r => ({ q: r.q, difficulty: r.difficulty, answer: r.answer }))]).slice(0, safeCount)
      result = pool.map(q => ({
        id: generateId(),
        category: "resume-based" as InterviewCategory,
        question: q.q,
        difficulty: q.difficulty,
        importance: importanceBadge(),
        answers: makeAnswers(q.answer),
        strategy: makeStrategy(["Can you provide more technical details?", "What alternatives did you consider?", "How would you improve this today?"]),
        tips: ["Be prepared for deep follow-ups on anything in your resume", "Quantify your impact with metrics", "Be honest about your contribution level"],
        projectDetail: makeProjectDetail(),
      }))
    } else {
      const staticQs = shuffle(RESUME_QUESTIONS).slice(0, Math.min(safeCount, RESUME_QUESTIONS.length)).map(q => ({
        id: generateId(),
        category: "resume-based" as InterviewCategory,
        question: q.q,
        difficulty: q.difficulty,
        importance: importanceBadge(),
        answers: makeAnswers(q.answer),
        strategy: makeStrategy(["Can you walk me through your approach?", "What tools and technologies did you use?", "What was the biggest challenge?"]),
        tips: ["Be ready to explain EVERY technology on your resume", "Practice deep-dive questions for each project", "Keep your answers focused on your contribution"],
        projectDetail: makeProjectDetail(),
      }))
      result = staticQs
    }
  }

  if (category === "mock-interview") {
    const techCount = Math.ceil(safeCount * 0.25)
    const codingCount = Math.ceil(safeCount * 0.20)
    const hrCount = Math.ceil(safeCount * 0.15)
    const behCount = Math.ceil(safeCount * 0.20)
    const resCount = safeCount - techCount - codingCount - hrCount - behCount

    const technical = generateQuestions({ category: "technical", count: techCount, difficulty })
    const coding = generateQuestions({ category: "coding", count: codingCount, difficulty })
    const hr = generateQuestions({ category: "hr", count: hrCount, difficulty })
    const behavioral = generateQuestions({ category: "behavioral", count: behCount, difficulty })
    const resume = generateQuestions({ category: "resume-based", count: Math.max(0, resCount), difficulty, resumeData })

    for (const q of technical) {
      result.push({ ...q, category: "mock-interview", strategy: makeStrategy(), tips: ["Stay calm and take your time", "Think out loud", "Ask clarifying questions"], projectDetail: makeProjectDetail() })
    }
    for (const q of coding) {
      result.push({ ...q, category: "mock-interview", strategy: makeStrategy(), tips: ["Practice writing code on paper", "Explain your thought process", "Test with examples"], projectDetail: makeProjectDetail() })
    }
    for (const q of hr) {
      result.push({ ...q, category: "mock-interview", strategy: makeStrategy(), tips: ["Be honest and authentic", "Keep answers concise", "Show enthusiasm"] })
    }
    for (const q of behavioral) {
      result.push({ ...q, category: "mock-interview", strategy: makeStrategy(), tips: ["Use STAR method", "Quantify achievements", "Focus on your role"], projectDetail: makeProjectDetail() })
    }
    for (const q of resume) {
      result.push({ ...q, category: "mock-interview", strategy: makeStrategy(), tips: ["Know your resume inside out", "Be ready for deep dives", "Connect to the role"], projectDetail: makeProjectDetail() })
    }
  }

  return result.slice(0, safeCount)
}

export function parseResumeText(text: string): ParsedResumeData {
  const lower = text.toLowerCase()
  const techKeywords = ["react", "angular", "vue", "node", "python", "java", "typescript", "javascript", "docker", "kubernetes", "aws", "azure", "gcp", "sql", "mongodb", "redis", "graphql", "rest", "api", "git", "linux", "ci/cd", "machine learning", "deep learning", "nlp", "tensorflow", "pytorch", "django", "flask", "spring", "express", "nextjs", "fastapi", "html", "css", "sass", "tailwind", "bootstrap", "redux", "webpack", "babel", "jest", "mocha", "cypress", "selenium", "jenkins", "terraform", "ansible", "kafka", "rabbitmq", "nginx", "apache", "postgresql", "mysql", "oracle", "dynamodb", "firebase", "heroku", "netlify", "vercel"]

  const lines = text.split("\n").map(l => l.trim()).filter(Boolean)
  const skills: string[] = []
  const technologies: string[] = []
  for (const kw of techKeywords) {
    if (lower.includes(kw)) {
      const display = kw.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
      skills.push(display)
      technologies.push(display)
    }
  }

  const projects: { name: string; technologies: string[]; description: string }[] = []
  let currentProject: { name: string; technologies: string[]; description: string } | null = null
  for (const line of lines) {
    if (/project|built|developed|created|architected|designed/i.test(line) && line.length < 100) {
      if (currentProject) projects.push(currentProject)
      currentProject = { name: line.replace(/^[\u2022\-*\d.\s]+/, "").trim(), technologies: [...technologies], description: "" }
    } else if (currentProject) {
      currentProject.description += line + " "
    }
  }
  if (currentProject) projects.push(currentProject)

  const experience: string[] = []
  const education: string[] = []
  const internships: string[] = []

  for (const line of lines) {
    if (/experience|worked|engineer|developer|intern|analyst|lead|manager/i.test(line) && line.length < 100) {
      if (/intern/i.test(line)) internships.push(line)
      else experience.push(line)
    }
    if (/university|college|b\.tech|b\.e|m\.tech|m\.e|bca|mca|bachelor|master|phd|degree|school/i.test(line)) {
      education.push(line)
    }
  }

  return {
    skills: [...new Set(skills)].slice(0, 20),
    projects: projects.slice(0, 5),
    education: education.slice(0, 3),
    experience: experience.slice(0, 5),
    internships: internships.slice(0, 3),
    technologies: [...new Set(technologies)].slice(0, 15),
  }
}
