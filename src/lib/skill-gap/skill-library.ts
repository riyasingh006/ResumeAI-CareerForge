import type { StepProject, StepResource } from "./types"

export interface SkillLibraryEntry {
  name: string
  category: string
  difficultyWeight: number
  aliases: string[]
  topics: string[]
  practicalTasks: string[]
  resources: StepResource[]
  project?: StepProject
}

export const SKILL_LIBRARY: SkillLibraryEntry[] = [
  {
    name: "JavaScript",
    category: "Programming Languages",
    difficultyWeight: 2,
    aliases: ["js", "ecmascript", "es6", "es2015", "vanilla js"],
    topics: [
      "Values, types, and scope",
      "Functions, closures, and the event loop",
      "Prototypes, classes, and `this`",
      "Promises, async/await, and fetch",
      "ES modules and tooling basics",
    ],
    practicalTasks: [
      "Build a to-do app with localStorage persistence using vanilla JS",
      "Refactor callback-based code to async/await with error handling",
      "Write unit tests for pure utility functions",
    ],
    resources: [
      { title: "The Modern JavaScript Tutorial", url: "https://javascript.info", type: "documentation" },
      { title: "JavaScript Mastery - Complete Course", channel: "CodeWithHarry", url: "https://www.youtube.com/playlist?list=PLu0W_9lII9ahR1blWXxgSlL4y9iQBnLpR", type: "video" },
      { title: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", type: "documentation" },
    ],
    project: {
      title: "Interactive Quiz App",
      description: "Build a timed quiz application with score tracking, localStorage persistence, and dynamic question rendering.",
      technologies: ["JavaScript", "HTML & CSS"],
      difficulty: "beginner",
    },
  },
  {
    name: "TypeScript",
    category: "Programming Languages",
    difficultyWeight: 2,
    aliases: ["ts"],
    topics: [
      "Type annotations and inference",
      "Interfaces, type aliases, and unions",
      "Generics and utility types",
      "Configuring tsconfig strictness",
      "Typing async code and third-party libs",
    ],
    practicalTasks: [
      "Migrate a small JavaScript project to strict-mode TypeScript",
      "Model a domain (e.g., orders and users) with discriminated unions",
      "Write generic helper functions with proper constraints",
    ],
    resources: [
      { title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html", type: "documentation" },
      { title: "TypeScript Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=30LWjhZzg50", type: "video" },
    ],
  },
  {
    name: "HTML & CSS",
    category: "Web Technologies",
    difficultyWeight: 1,
    aliases: ["html", "css", "html5", "css3", "html/css", "scss", "sass"],
    topics: [
      "Semantic HTML and document structure",
      "Flexbox and CSS Grid layout",
      "Responsive units and media queries",
      "Specificity, inheritance, and the cascade",
      "CSS custom properties and modern selectors",
    ],
    practicalTasks: [
      "Recreate a real landing page pixel-close without frameworks",
      "Build a responsive card grid that works from 320px to desktop",
      "Implement a dark mode using custom properties",
    ],
    resources: [
      { title: "Learn HTML", url: "https://web.dev/learn/html", type: "documentation" },
      { title: "Learn CSS", url: "https://web.dev/learn/css", type: "documentation" },
      { title: "CSS Full Course for Beginners", channel: "SuperSimpleDev", url: "https://www.youtube.com/watch?v=1Rs2ND1ryYc", type: "video" },
    ],
    project: {
      title: "Responsive Portfolio Site",
      description: "Design and build your own responsive portfolio with semantic HTML, modern CSS layout, and accessible navigation.",
      technologies: ["HTML & CSS", "Responsive Design"],
      difficulty: "beginner",
    },
  },
  {
    name: "React",
    category: "Frontend Frameworks",
    difficultyWeight: 3,
    aliases: ["reactjs", "react.js", "react 18", "react hooks"],
    topics: [
      "Components, props, and composition",
      "State, effects, and the hook rules",
      "Lists, keys, and conditional rendering",
      "Forms and controlled inputs",
      "Context and lifting state up",
    ],
    practicalTasks: [
      "Build a multi-step form with validation",
      "Fetch and display API data with loading/error states",
      "Extract reusable components from a larger UI",
    ],
    resources: [
      { title: "React Official Docs - Learn", url: "https://react.dev/learn", type: "documentation" },
      { title: "React.js Full Course for Beginners", channel: "Net Ninja", url: "https://www.youtube.com/playlist?list=PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d", type: "video" },
    ],
    project: {
      title: "Movie Discovery App",
      description: "Build a React app that searches a public movie API, supports favorites with persistence, and uses routing.",
      technologies: ["React", "REST APIs", "TypeScript"],
      difficulty: "intermediate",
    },
  },
  {
    name: "Next.js",
    category: "Frontend Frameworks",
    difficultyWeight: 3,
    aliases: ["nextjs", "next js"],
    topics: [
      "File-based routing and layouts",
      "Server vs client components",
      "Data fetching and caching strategies",
      "API routes and server actions",
      "Deployment on Vercel",
    ],
    practicalTasks: [
      "Convert a CRA/Vite app to Next.js App Router",
      "Implement SSR data fetching with revalidation",
      "Add an API route that talks to a database",
    ],
    resources: [
      { title: "Next.js Learn Course", url: "https://nextjs.org/learn", type: "course" },
      { title: "Next.js for Beginners - Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=1WmNXEVia8I", type: "video" },
    ],
  },
  {
    name: "Vue.js",
    category: "Frontend Frameworks",
    difficultyWeight: 3,
    aliases: ["vue", "vuejs", "vue 3"],
    topics: [
      "Templates, directives, and reactivity",
      "Composition API fundamentals",
      "Component communication patterns",
      "Vue Router and Pinia state management",
    ],
    practicalTasks: [
      "Build a CRUD dashboard with Vue Router and Pinia",
      "Create a reusable form component library",
    ],
    resources: [
      { title: "Vue.js Official Tutorial", url: "https://vuejs.org/tutorial/", type: "course" },
      { title: "Vue.js Full Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=FXpIoQ_rT_c", type: "video" },
    ],
  },
  {
    name: "Angular",
    category: "Frontend Frameworks",
    difficultyWeight: 4,
    aliases: ["angular 2+", "angularjs 2"],
    topics: [
      "Components, templates, and data binding",
      "Dependency injection and services",
      "RxJS observables in practice",
      "Routing, guards, and lazy loading",
    ],
    practicalTasks: [
      "Build an admin dashboard with lazy-loaded feature modules",
      "Implement an HTTP interceptor for auth tokens",
    ],
    resources: [
      { title: "Angular Official Docs", url: "https://angular.dev", type: "documentation" },
      { title: "Angular for Beginners Course", channel: "Academind", url: "https://www.youtube.com/watch?v=3qBXWUpoPHo", type: "video" },
    ],
  },
  {
    name: "Redux",
    category: "Frontend Frameworks",
    difficultyWeight: 3,
    aliases: ["redux toolkit", "state management", "zustand", "mobx"],
    topics: [
      "Store, actions, and reducers",
      "Redux Toolkit slices and thunks",
      "Normalized state shape",
      "When (not) to reach for global state",
    ],
    practicalTasks: [
      "Manage shopping-cart state with Redux Toolkit",
      "Replace prop drilling with typed slices",
    ],
    resources: [
      { title: "Redux Toolkit Quick Start", url: "https://redux-toolkit.js.org/tutorials/quick-start", type: "documentation" },
    ],
  },
  {
    name: "Tailwind CSS",
    category: "Web Technologies",
    difficultyWeight: 1,
    aliases: ["tailwind", "tailwindcss"],
    topics: [
      "Utility-first workflow",
      "Responsive and state variants",
      "Theme customization and design tokens",
      "Component extraction patterns",
    ],
    practicalTasks: [
      "Rebuild an existing component library in Tailwind",
      "Configure a custom color/spacing theme",
    ],
    resources: [
      { title: "Tailwind CSS Documentation", url: "https://tailwindcss.com/docs/installation", type: "documentation" },
    ],
  },
  {
    name: "Jest",
    category: "Testing & QA",
    difficultyWeight: 2,
    aliases: ["unit testing", "vitest", "testing", "jest/vitest", "automated testing"],
    topics: [
      "Test structure and assertions",
      "Mocks, spies, and stubs",
      "Testing async code",
      "Coverage and testing strategy",
    ],
    practicalTasks: [
      "Reach 80% coverage on a utility module",
      "Test an async service with mocked HTTP",
    ],
    resources: [
      { title: "Jest Getting Started", url: "https://jestjs.io/docs/getting-started", type: "documentation" },
    ],
  },
  {
    name: "Node.js",
    category: "Backend Frameworks",
    difficultyWeight: 3,
    aliases: ["node", "nodejs", "node js"],
    topics: [
      "Event-driven architecture and streams",
      "npm ecosystem and package management",
      "File, buffer, and stream APIs",
      "Error handling patterns",
      "Environment configuration and secrets",
    ],
    practicalTasks: [
      "Build a CLI tool published to npm",
      "Stream-process a large CSV file without loading it into memory",
    ],
    resources: [
      { title: "Node.js Official Learn Guides", url: "https://nodejs.org/en/learn", type: "documentation" },
      { title: "Node.js and Express.js - Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=Oe421EPjeBE", type: "video" },
    ],
  },
  {
    name: "Express",
    category: "Backend Frameworks",
    difficultyWeight: 2,
    aliases: ["expressjs", "express.js"],
    topics: [
      "Routing and middleware",
      "Request validation and error handlers",
      "Serving JSON APIs",
      "Structuring a scalable Express app",
    ],
    practicalTasks: [
      "Build a REST resource with full CRUD and validation middleware",
      "Centralize error handling with a custom error class",
    ],
    resources: [
      { title: "Express Official Guide", url: "https://expressjs.com/en/guide/routing.html", type: "documentation" },
    ],
  },
  {
    name: "Python",
    category: "Programming Languages",
    difficultyWeight: 2,
    aliases: ["py", "python3"],
    topics: [
      "Syntax, data structures, and comprehensions",
      "Functions, decorators, and generators",
      "OOP and dataclasses",
      "Virtual environments and packaging",
      "Standard library highlights",
    ],
    practicalTasks: [
      "Write a web scraper with requests + error handling",
      "Package a small CLI with argparse or typer",
      "Profile and optimize a slow function",
    ],
    resources: [
      { title: "Official Python Tutorial", url: "https://docs.python.org/3/tutorial/", type: "documentation" },
      { title: "Python for Everybody - Complete Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=8DvywoWv6fI", type: "video" },
    ],
    project: {
      title: "Expense Tracker CLI",
      description: "Build a command-line expense tracker with CSV storage, monthly reports, and charts exported as images.",
      technologies: ["Python", "SQL"],
      difficulty: "beginner",
    },
  },
  {
    name: "Java",
    category: "Programming Languages",
    difficultyWeight: 3,
    aliases: ["java 17", "core java"],
    topics: [
      "OOP principles in Java",
      "Collections framework",
      "Streams and lambdas",
      "Exception handling and generics",
      "JVM memory model basics",
    ],
    practicalTasks: [
      "Build a console library-management system with collections",
      "Refactor imperative loops to streams",
    ],
    resources: [
      { title: "Java Learning Path", url: "https://dev.java/learn/", type: "documentation" },
      { title: "Java Programming for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=eIrMbAQSU34", type: "video" },
    ],
  },
  {
    name: "Go",
    category: "Programming Languages",
    difficultyWeight: 3,
    aliases: ["golang"],
    topics: [
      "Syntax, structs, and interfaces",
      "Goroutines and channels",
      "Error handling idioms",
      "Building HTTP services",
    ],
    practicalTasks: [
      "Build a concurrent web crawler with worker pools",
      "Write a small REST API with net/http",
    ],
    resources: [
      { title: "A Tour of Go", url: "https://go.dev/tour/", type: "course" },
      { title: "Go Programming Tutorial - Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=YS4e4q9oBaU", type: "video" },
    ],
  },
  {
    name: "Rust",
    category: "Programming Languages",
    difficultyWeight: 5,
    aliases: [],
    topics: [
      "Ownership, borrowing, and lifetimes",
      "Enums, pattern matching, and Option/Result",
      "Traits and generics",
      "Cargo and modules",
    ],
    practicalTasks: [
      "Build a CLI grep clone (minigrep)",
      "Rewrite a small Python script in Rust and compare performance",
    ],
    resources: [
      { title: "The Rust Book", url: "https://doc.rust-lang.org/book/", type: "documentation" },
      { title: "Rust Programming Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=zF34dRivLOw", type: "video" },
    ],
  },
  {
    name: "C++",
    category: "Programming Languages",
    difficultyWeight: 4,
    aliases: ["cpp", "c/c++"],
    topics: [
      "Pointers, references, and memory management",
      "Classes, RAII, and smart pointers",
      "STL containers and algorithms",
      "Templates basics",
    ],
    practicalTasks: [
      "Implement your own vector container",
      "Solve 20 STL-focused algorithm problems",
    ],
    resources: [
      { title: "LearnCpp Tutorial", url: "https://www.learncpp.com/", type: "course" },
      { title: "C++ Programming Course - Beginner to Advanced", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=vLnPwxZdW4Y", type: "video" },
    ],
  },
  {
    name: "C#",
    category: "Programming Languages",
    difficultyWeight: 3,
    aliases: ["csharp", ".net", "dotnet", "asp.net"],
    topics: [
      "C# language essentials and LINQ",
      "ASP.NET Core Web APIs",
      "Entity Framework Core",
      "Dependency injection built-in",
    ],
    practicalTasks: [
      "Build a minimal ASP.NET Core API with EF Core and SQLite",
    ],
    resources: [
      { title: "C# Learning Materials", url: "https://dotnet.microsoft.com/en-us/learn/csharp", type: "course" },
      { title: "C# Tutorial - Full Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=GhQdlIFylQ8", type: "video" },
    ],
  },
  {
    name: "PHP",
    category: "Programming Languages",
    difficultyWeight: 2,
    aliases: [],
    topics: [
      "PHP syntax and forms",
      "Sessions and authentication",
      "Composer and PSR standards",
      "Laravel fundamentals",
    ],
    practicalTasks: [
      "Build a blog with Laravel (CRUD + auth)",
    ],
    resources: [
      { title: "PHP The Right Way", url: "https://phptherightway.com/", type: "documentation" },
      { title: "PHP Programming Language Tutorial", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=OK_JCtrrv-c", type: "video" },
    ],
  },
  {
    name: "Ruby",
    category: "Programming Languages",
    difficultyWeight: 2,
    aliases: ["ruby on rails", "rails"],
    topics: [
      "Ruby object model and blocks",
      "Rails MVC structure",
      "ActiveRecord associations",
      "Rails routing and controllers",
    ],
    practicalTasks: [
      "Ship a Rails CRUD app with authentication",
    ],
    resources: [
      { title: "Ruby Documentation", url: "https://www.ruby-lang.org/en/documentation/", type: "documentation" },
      { title: "Ruby Programming Language - Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=t_ispmWmdjY", type: "video" },
    ],
  },
  {
    name: "Kotlin",
    category: "Programming Languages",
    difficultyWeight: 3,
    aliases: [],
    topics: [
      "Null safety and data classes",
      "Coroutines basics",
      "Android fundamentals with Jetpack Compose",
    ],
    practicalTasks: [
      "Build a note-taking Android app with Room persistence",
    ],
    resources: [
      { title: "Kotlin Official Docs", url: "https://kotlinlang.org/docs/home.html", type: "documentation" },
      { title: "Kotlin Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=EExSSotojVI", type: "video" },
    ],
  },
  {
    name: "Swift",
    category: "Programming Languages",
    difficultyWeight: 3,
    aliases: ["swiftui", "ios development"],
    topics: [
      "Swift syntax and optionals",
      "SwiftUI declarative views",
      "Navigation and state management",
    ],
    practicalTasks: [
      "Build an iOS weather app consuming a public API",
    ],
    resources: [
      { title: "SwiftUI Tutorials", url: "https://developer.apple.com/tutorials/swiftui", type: "course" },
      { title: "Swift Programming Tutorial - Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=comQ1-x2a1Q", type: "video" },
    ],
  },
  {
    name: "Scala",
    category: "Programming Languages",
    difficultyWeight: 4,
    aliases: [],
    topics: [
      "Immutable data and pattern matching",
      "Functional programming style",
      "Spark APIs in Scala",
    ],
    practicalTasks: [
      "Port a PySpark job to Scala Spark",
    ],
    resources: [
      { title: "Scala Tour", url: "https://docs.scala-lang.org/tour/basics.html", type: "documentation" },
    ],
  },
  {
    name: "R",
    category: "Programming Languages",
    difficultyWeight: 3,
    aliases: ["r programming", "rstudio"],
    topics: [
      "Tidyverse data wrangling",
      "ggplot2 visualization grammar",
      "Statistical modeling workflows",
    ],
    practicalTasks: [
      "Complete an exploratory analysis notebook in RMarkdown",
    ],
    resources: [
      { title: "R for Data Science (online book)", url: "https://r4ds.hadley.nz/", type: "documentation" },
    ],
  },
  {
    name: "SQL",
    category: "Databases",
    difficultyWeight: 2,
    aliases: ["structured query language", "sql queries"],
    topics: [
      "SELECTs, joins, and aggregations",
      "Subqueries and CTEs",
      "Indexes and query plans",
      "Normalization and schema design",
      "Window functions",
    ],
    practicalTasks: [
      "Solve the LeetCode Top SQL 50 study plan",
      "Design a normalized schema for an e-commerce domain",
      "Optimize a slow query using EXPLAIN",
    ],
    resources: [
      { title: "SQLBolt Interactive Lessons", url: "https://sqlbolt.com/", type: "practice" },
      { title: "LeetCode Top SQL 50", url: "https://leetcode.com/studyplan/top-sql-50/", type: "practice" },
      { title: "SQL Tutorial - Full Database Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", type: "video" },
    ],
  },
  {
    name: "PostgreSQL",
    category: "Databases",
    difficultyWeight: 3,
    aliases: ["postgres", "psql", "postgre"],
    topics: [
      "Installation, roles, and permissions",
      "Data types and constraints",
      "Transactions and isolation levels",
      "Indexing strategies (B-tree, GIN)",
      "Backup and restore",
    ],
    practicalTasks: [
      "Load a public dataset and answer 10 analytical questions in SQL",
      "Add indexes and measure query-plan improvements",
    ],
    resources: [
      { title: "PostgreSQL Official Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html", type: "documentation" },
      { title: "PostgreSQL Tutorial - Full Course", channel: "Amigoscode", url: "https://www.youtube.com/watch?v=qw--VYLpxG4", type: "video" },
    ],
  },
  {
    name: "MySQL",
    category: "Databases",
    difficultyWeight: 2,
    aliases: ["maria db", "mariadb"],
    topics: [
      "Schema design and storage engines",
      "Joins and indexing",
      "Replication basics",
    ],
    practicalTasks: [
      "Design and seed a multi-table MySQL schema for a booking app",
    ],
    resources: [
      { title: "MySQL Reference Manual", url: "https://dev.mysql.com/doc/", type: "documentation" },
      { title: "MySQL Database - Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=7S_tz1z_5bA", type: "video" },
    ],
  },
  {
    name: "MongoDB",
    category: "Databases",
    difficultyWeight: 2,
    aliases: ["mongo", "nosql"],
    topics: [
      "Documents and collections",
      "Query language and aggregation pipeline",
      "Schema design for documents",
      "Indexes and performance",
    ],
    practicalTasks: [
      "Model a blog domain (posts/comments/users) and run aggregation reports",
    ],
    resources: [
      { title: "MongoDB University Free Courses", url: "https://learn.mongodb.com/", type: "course" },
      { title: "MongoDB Complete Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=ofme2o29ngU", type: "video" },
    ],
  },
  {
    name: "DynamoDB",
    category: "Databases",
    difficultyWeight: 3,
    aliases: ["aws dynamodb"],
    topics: [
      "Partition and sort key design",
      "Access patterns first design",
      "On-demand vs provisioned capacity",
    ],
    practicalTasks: [
      "Design single-table access for a URL shortener",
    ],
    resources: [
      { title: "DynamoDB Developer Guide", url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html", type: "documentation" },
    ],
  },
  {
    name: "Redis",
    category: "Databases",
    difficultyWeight: 3,
    aliases: ["caching", "elasticache"],
    topics: [
      "Key-value data structures (strings, hashes, sets, sorted sets)",
      "TTLs and eviction policies",
      "Cache-aside pattern and invalidation",
      "Pub/sub and streams",
      "Persistence options",
    ],
    practicalTasks: [
      "Add a Redis cache layer to an existing API and measure hit rate",
      "Implement a rate limiter with sorted sets",
    ],
    resources: [
      { title: "Redis Docs - Develop with Redis", url: "https://redis.io/docs/latest/develop/", type: "documentation" },
      { title: "Redis Crash Course", channel: "Traversy Media", url: "https://www.youtube.com/watch?v=Hbt56gFj998", type: "video" },
    ],
    project: {
      title: "Rate-Limited URL Shortener",
      description: "Build a URL shortener with Redis-backed caching, click analytics counters, and token-bucket rate limiting.",
      technologies: ["Redis", "Node.js", "PostgreSQL"],
      difficulty: "intermediate",
    },
  },
  {
    name: "Elasticsearch",
    category: "Databases",
    difficultyWeight: 4,
    aliases: ["opensearch", "elastic"],
    topics: [
      "Inverted index fundamentals",
      "Mappings and analyzers",
      "Query DSL (full-text and filters)",
      "Aggregations for analytics",
    ],
    practicalTasks: [
      "Index a product catalog and build autocomplete search",
    ],
    resources: [
      { title: "Elasticsearch Guide", url: "https://www.elastic.co/guide/index.html", type: "documentation" },
    ],
  },
  {
    name: "GraphQL",
    category: "Architecture & APIs",
    difficultyWeight: 3,
    aliases: ["apollo", "graph ql"],
    topics: [
      "Schema design and types",
      "Queries, mutations, subscriptions",
      "Resolvers and N+1 problem (DataLoader)",
      "Compared to REST trade-offs",
    ],
    practicalTasks: [
      "Wrap an existing REST API with a GraphQL layer",
      "Batch related lookups with DataLoader",
    ],
    resources: [
      { title: "GraphQL Official Learn", url: "https://graphql.org/learn/", type: "documentation" },
      { title: "GraphQL Full Course - Beginner to Advanced", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=ed8SzALpx1Q", type: "video" },
    ],
  },
  {
    name: "REST APIs",
    category: "Architecture & APIs",
    difficultyWeight: 2,
    aliases: ["rest", "restful", "rest api", "api development", "api design", "apis"],
    topics: [
      "Resources, verbs, and status codes",
      "Versioning and pagination",
      "Authentication (JWT, OAuth2 flows)",
      "Idempotency and error contracts",
      "OpenAPI documentation",
    ],
    practicalTasks: [
      "Design and document an OpenAPI spec before coding",
      "Implement JWT auth with refresh tokens",
    ],
    resources: [
      { title: "MDN HTTP Overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", type: "documentation" },
      { title: "OpenAPI Specification", url: "https://spec.openapis.org/oas/latest.html", type: "documentation" },
    ],
  },
  {
    name: "Microservices",
    category: "Architecture & APIs",
    difficultyWeight: 5,
    aliases: ["microservices architecture", "service oriented architecture"],
    topics: [
      "Service boundaries and decomposition",
      "Inter-service communication (sync vs async)",
      "Saga and outbox patterns",
      "Service discovery and gateways",
    ],
    practicalTasks: [
      "Split a monolith into two services communicating over events",
    ],
    resources: [
      { title: "Microservices.io Patterns", url: "https://microservices.io/patterns/microservices.html", type: "documentation" },
    ],
  },
  {
    name: "System Design",
    category: "Architecture & APIs",
    difficultyWeight: 5,
    aliases: ["system architecture", "distributed systems design", "scalability"],
    topics: [
      "Requirements estimation and back-of-envelope math",
      "Load balancing, caching, CDNs",
      "Data partitioning and replication",
      "CAP theorem and consistency models",
      "Designing for failure",
    ],
    practicalTasks: [
      "Write a full design doc for a URL shortener (estimates, API, schema, bottlenecks)",
      "Design a chat app and a news feed end-to-end on paper",
      "Review one system-design interview video weekly and critique it",
    ],
    resources: [
      { title: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer", type: "repository" },
      { title: "System Design for Interviews", channel: "freeCodeCamp", url: "https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX", type: "video" },
    ],
    project: {
      title: "Design Doc Portfolio",
      description: "Write three deep system-design documents (URL shortener, chat app, feed) with diagrams, capacity estimates, and trade-off analysis.",
      technologies: ["System Design", "Distributed Systems"],
      difficulty: "advanced",
    },
  },
  {
    name: "Distributed Systems",
    category: "Architecture & APIs",
    difficultyWeight: 5,
    aliases: ["distributed computing"],
    topics: [
      "Consensus and leader election",
      "Replication and quorums",
      "Message delivery semantics",
      "Clocks and ordering events",
    ],
    practicalTasks: [
      "Implement a simple key-value store with replication",
    ],
    resources: [
      { title: "Distributed Systems in One Lesson", channel: "Nathaniel Schutta", url: "https://www.youtube.com/watch?v=UEAMfLPZZhE", type: "video" },
    ],
  },
  {
    name: "Authentication & Security",
    category: "Cybersecurity",
    difficultyWeight: 3,
    aliases: ["auth", "authentication", "oauth", "jwt", "authorization", "secure coding practices"],
    topics: [
      "Sessions vs tokens (JWT) trade-offs",
      "OAuth2 flows and when to use each",
      "Password hashing and credential storage",
      "OWASP Top 10 for API developers",
      "Rate limiting and brute-force protection",
    ],
    practicalTasks: [
      "Implement login with hashed passwords, refresh rotation, and lockout",
      "Add rate limiting to auth endpoints",
    ],
    resources: [
      { title: "Auth0 Docs - Get Started", url: "https://auth0.com/docs/get-started", type: "documentation" },
      { title: "OWASP Top Ten", url: "https://owasp.org/www-project-top-ten/", type: "documentation" },
    ],
  },
  {
    name: "Git",
    category: "Developer Tools",
    difficultyWeight: 1,
    aliases: ["github", "gitlab", "version control", "bitbucket"],
    topics: [
      "Commits, branches, and merges",
      "Rebasing and conflict resolution",
      "Pull-request workflows",
      "Tags and release flow",
    ],
    practicalTasks: [
      "Practice interactive rebase to clean a messy history",
      "Resolve a three-way merge conflict deliberately",
    ],
    resources: [
      { title: "Pro Git Book", url: "https://git-scm.com/book/en/v2", type: "documentation" },
      { title: "Git & GitHub Crash Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=q8EevlEpQ2A", type: "video" },
    ],
  },
  {
    name: "Docker",
    category: "DevOps & Infrastructure",
    difficultyWeight: 3,
    aliases: ["containers", "containerization"],
    topics: [
      "Images, layers, and registries",
      "Writing efficient Dockerfiles",
      "Volumes and networking",
      "Docker Compose for local stacks",
      "Multi-stage builds",
    ],
    practicalTasks: [
      "Containerize an existing app with a multi-stage build under 200MB",
      "Define a full dev stack (app + db + cache) in Compose",
    ],
    resources: [
      { title: "Docker Get Started", url: "https://docs.docker.com/get-started/", type: "course" },
      { title: "Docker Tutorial for Beginners", channel: "TechWorld with Nana", url: "https://www.youtube.com/watch?v=fqMOX6JJhGo", type: "video" },
    ],
    project: {
      title: "Containerized Microblog",
      description: "Containerize a small web app with a Postgres database using Docker Compose, with health checks and named volumes.",
      technologies: ["Docker", "PostgreSQL"],
      difficulty: "beginner",
    },
  },
  {
    name: "Kubernetes",
    category: "DevOps & Infrastructure",
    difficultyWeight: 5,
    aliases: ["k8s", "eks", "minikube"],
    topics: [
      "Cluster architecture and API objects",
      "Pods, Deployments, and Services",
      "ConfigMaps, Secrets, and probes",
      "Ingress and DNS-based routing",
      "Helm packaging and rollouts",
      "Autoscaling (HPA) basics",
    ],
    practicalTasks: [
      "Run a local cluster with Minikube/kind and deploy a two-service app",
      "Add liveness/readiness probes and perform a zero-downtime rollout",
      "Package the app as a Helm chart",
    ],
    resources: [
      { title: "Kubernetes Official Tutorials", url: "https://kubernetes.io/docs/tutorials/", type: "course" },
      { title: "Kubernetes - Full Course for Beginners", channel: "TechWorld with Nana", url: "https://www.youtube.com/watch?v=X48VuDVv0do", type: "video" },
      { title: "kubernetes/kubernetes", url: "https://github.com/kubernetes/kubernetes", type: "repository" },
    ],
    project: {
      title: "HA Deployment on Kubernetes",
      description: "Deploy a stateless API plus Redis on Kubernetes with HPA autoscaling, Ingress routing, and rolling-update strategy.",
      technologies: ["Kubernetes", "Docker", "Redis"],
      difficulty: "advanced",
    },
  },
  {
    name: "Helm",
    category: "DevOps & Infrastructure",
    difficultyWeight: 3,
    aliases: ["helm charts"],
    topics: [
      "Chart structure and templating",
      "Values files per environment",
      "Hooks and release upgrades",
    ],
    practicalTasks: [
      "Templatize a raw K8s manifest set into a reusable chart",
    ],
    resources: [
      { title: "Helm Docs", url: "https://helm.sh/docs/", type: "documentation" },
    ],
  },
  {
    name: "Terraform",
    category: "DevOps & Infrastructure",
    difficultyWeight: 4,
    aliases: ["infrastructure as code", "iac", "pulumi", "cloudformation"],
    topics: [
      "Providers, resources, and state",
      "Variables, outputs, and modules",
      "Plan/apply workflows and drift",
      "Remote state and locking",
    ],
    practicalTasks: [
      "Provision a VPC + VM + bucket in your chosen cloud via Terraform",
      "Refactor repeated resources into a module",
    ],
    resources: [
      { title: "Terraform Tutorials", url: "https://developer.hashicorp.com/terraform/tutorials", type: "course" },
      { title: "Terraform - Full Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=SLB_c_ayRMo", type: "video" },
    ],
  },
  {
    name: "Ansible",
    category: "DevOps & Infrastructure",
    difficultyWeight: 3,
    aliases: ["configuration management"],
    topics: [
      "Inventory, playbooks, and roles",
      "Idempotent task design",
      "Vaults for secrets",
    ],
    practicalTasks: [
      "Write a playbook that hardens a fresh Ubuntu VM (users, firewall, updates)",
    ],
    resources: [
      { title: "Ansible Getting Started", url: "https://docs.ansible.com/ansible/latest/getting_started/index.html", type: "documentation" },
      { title: "Ansible Tutorial - Full Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=MNGfPn0Yvs8", type: "video" },
    ],
  },
  {
    name: "CI/CD",
    category: "DevOps & Infrastructure",
    difficultyWeight: 3,
    aliases: ["cicd", "ci/cd pipelines", "continuous integration", "continuous delivery", "continuous deployment", "devops pipelines"],
    topics: [
      "Pipeline stages (build, test, scan, deploy)",
      "Branching strategies and triggers",
      "Artifact management",
      "Deployment strategies (blue-green, canary)",
      "Secrets in pipelines",
    ],
    practicalTasks: [
      "Build a pipeline that tests, builds a Docker image, and deploys on merge",
      "Add a canary deployment step with manual approval gate",
    ],
    resources: [
      { title: "GitHub Actions Documentation", url: "https://docs.github.com/en/actions", type: "documentation" },
      { title: "GitHub Actions - Full Course", channel: "TechWorld with Nana", url: "https://www.youtube.com/watch?v=R8_veQiYBjI", type: "video" },
    ],
    project: {
      title: "Zero-Touch Release Pipeline",
      description: "Create a CI/CD pipeline that runs tests, scans the image, pushes to a registry, and canary-deploys to staging automatically.",
      technologies: ["GitHub Actions", "Docker", "CI/CD"],
      difficulty: "intermediate",
    },
  },
  {
    name: "Jenkins",
    category: "DevOps & Infrastructure",
    difficultyWeight: 3,
    aliases: [],
    topics: [
      "Jenkinsfile declarative pipelines",
      "Agents and nodes",
      "Plugins ecosystem",
    ],
    practicalTasks: [
      "Recreate a GitHub Actions workflow as a Jenkinsfile",
    ],
    resources: [
      { title: "Jenkins User Documentation", url: "https://www.jenkins.io/doc/", type: "documentation" },
      { title: "Jenkins - Full Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=6YZvp2GwT0A", type: "video" },
    ],
  },
  {
    name: "Linux",
    category: "Operating Systems",
    difficultyWeight: 2,
    aliases: ["unix", "ubuntu", "debian", "centos", "rhel"],
    topics: [
      "Filesystem hierarchy and permissions",
      "Processes, signals, and services (systemd)",
      "Users, groups, and sudo policy",
      "Networking tools and firewall basics",
      "Log inspection and journalctl",
    ],
    practicalTasks: [
      "Set up a headless server user with SSH keys and hardened sshd config",
      "Diagnose a failing service using journalctl and logs only",
    ],
    resources: [
      { title: "Introduction to Linux (edX)", url: "https://www.edx.org/learn/linux/the-linux-foundation-introduction-to-linux", type: "course" },
      { title: "Linux Journey", url: "https://linuxjourney.com/", type: "course" },
    ],
  },
  {
    name: "Shell Scripting",
    category: "Programming Languages",
    difficultyWeight: 2,
    aliases: ["bash", "shell", "zsh", "powershell", "scripting"],
    topics: [
      "Variables, conditionals, loops",
      "Pipes, redirection, exit codes",
      "Cron jobs and automation",
      "Safe scripting (set -euo pipefail)",
    ],
    practicalTasks: [
      "Write a backup script with rotation and logging, scheduled via cron",
    ],
    resources: [
      { title: "Shell Scripting Tutorial", url: "https://www.shellscript.sh/", type: "course" },
    ],
  },
  {
    name: "AWS",
    category: "Cloud Platforms",
    difficultyWeight: 4,
    aliases: ["amazon web services", "ec2", "s3", "lambda", "aws cloud"],
    topics: [
      "Core services (EC2, S3, RDS, Lambda, IAM)",
      "IAM policies and least privilege",
      "VPC networking fundamentals",
      "Managed containers (ECS/EKS)",
      "Cost monitoring and budgets",
    ],
    practicalTasks: [
      "Host a static site on S3 + CloudFront with a custom domain",
      "Deploy a serverless API (API Gateway + Lambda + DynamoDB)",
    ],
    resources: [
      { title: "AWS Skill Builder", url: "https://skillbuilder.aws/", type: "course" },
      { title: "AWS Certified Cloud Practitioner Essentials", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=NhDYbskXRgc", type: "video" },
    ],
  },
  {
    name: "Azure",
    category: "Cloud Platforms",
    difficultyWeight: 4,
    aliases: ["microsoft azure", "az-900", "aks"],
    topics: [
      "Subscriptions, resource groups, ARM/Bicep",
      "Core services (VMs, App Service, Functions, Storage)",
      "Entra ID identity basics",
      "Azure networking (VNets)",
    ],
    practicalTasks: [
      "Deploy a web app with staging slots and a Bicep template",
    ],
    resources: [
      { title: "Azure Fundamentals Learning Path", url: "https://learn.microsoft.com/en-us/training/paths/azure-fundamentals/", type: "course" },
      { title: "Azure Fundamentals Certification (AZ-900)", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=5abffC-K40c", type: "video" },
    ],
  },
  {
    name: "GCP",
    category: "Cloud Platforms",
    difficultyWeight: 4,
    aliases: ["google cloud", "google cloud platform", "gke", "bigquery"],
    topics: [
      "Projects, IAM, and billing structure",
      "Compute options (Compute Engine, Cloud Run, GKE)",
      "BigQuery data warehouse basics",
      "Pub/Sub messaging",
    ],
    practicalTasks: [
      "Deploy a containerized API to Cloud Run behind a load balancer",
    ],
    resources: [
      { title: "Google Cloud Skills Boost", url: "https://www.cloudskillsboost.google/", type: "course" },
      { title: "GCP Associate Cloud Engineer Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=jpno8FSqpc8", type: "video" },
    ],
  },
  {
    name: "Prometheus",
    category: "DevOps & Infrastructure",
    difficultyWeight: 3,
    aliases: ["prometheus metrics"],
    topics: [
      "Metrics types and exposition formats",
      "PromQL queries",
      "Scrape configs and exporters",
      "Alertmanager rules",
    ],
    practicalTasks: [
      "Instrument an app with custom metrics and build three dashboards",
    ],
    resources: [
      { title: "Prometheus Documentation", url: "https://prometheus.io/docs/introduction/overview/", type: "documentation" },
      { title: "Prometheus Monitoring Tutorial", channel: "Anton Putra", url: "https://www.youtube.com/watch?v=QoDqxm7ybLc", type: "video" },
    ],
  },
  {
    name: "Grafana",
    category: "DevOps & Infrastructure",
    difficultyWeight: 2,
    aliases: ["dashboards", "visualization ops"],
    topics: [
      "Data sources and panels",
      "Dashboard variables and templating",
      "Alerting workflows",
    ],
    practicalTasks: [
      "Build an SLO dashboard with error-budget burn alerts",
    ],
    resources: [
      { title: "Grafana Tutorials", url: "https://grafana.com/tutorials/", type: "course" },
    ],
  },
  {
    name: "Monitoring & Observability",
    category: "DevOps & Infrastructure",
    difficultyWeight: 4,
    aliases: ["observability", "monitoring", "logging", "alerting", "opentelemetry", "datadog"],
    topics: [
      "Metrics vs logs vs traces",
      "SLIs, SLOs, and error budgets",
      "Structured logging and correlation IDs",
      "OpenTelemetry instrumentation",
      "Alert design that avoids noise",
    ],
    practicalTasks: [
      "Add distributed tracing across two services with OpenTelemetry",
      "Define SLIs/SLOs for one user journey and alert on burn rate",
    ],
    resources: [
      { title: "OpenTelemetry Documentation", url: "https://opentelemetry.io/docs/", type: "documentation" },
      { title: "Prometheus Monitoring Tutorial", channel: "Anton Putra", url: "https://www.youtube.com/watch?v=QoDqxm7ybLc", type: "video" },
    ],
  },
  {
    name: "Statistics",
    category: "Data Science",
    difficultyWeight: 4,
    aliases: ["probability", "probability and statistics", "statistical analysis", "hypothesis testing"],
    topics: [
      "Descriptive stats and distributions",
      "Sampling and the central limit theorem",
      "Confidence intervals",
      "Hypothesis tests (t-test, chi-square)",
      "Correlation vs causation; common pitfalls",
    ],
    practicalTasks: [
      "Analyze a public dataset and report findings with confidence intervals",
      "Simulate the CLT with code to build intuition",
    ],
    resources: [
      { title: "Khan Academy Statistics & Probability", url: "https://www.khanacademy.org/math/statistics-probability", type: "course" },
      { title: "Statistics Fundamentals - StatQuest", channel: "StatQuest", url: "https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9", type: "video" },
    ],
  },
  {
    name: "Machine Learning",
    category: "AI / Machine Learning",
    difficultyWeight: 4,
    aliases: ["ml", "supervised learning", "predictive modeling", "model training"],
    topics: [
      "Supervised vs unsupervised learning",
      "Regression and classification algorithms",
      "Train/validation/test splits and leakage",
      "Evaluation metrics per problem type",
      "Bias-variance trade-off and regularization",
      "Feature engineering basics",
    ],
    practicalTasks: [
      "Build a classifier end-to-end on a Kaggle dataset with proper CV",
      "Beat a baseline with feature engineering only (no model change)",
    ],
    resources: [
      { title: "Machine Learning Specialization", url: "https://www.coursera.org/specializations/machine-learning-introduction", type: "course" },
      { title: "Machine Learning for Everybody", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=i_LwzRVP7bg", type: "video" },
      { title: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course", type: "course" },
    ],
    project: {
      title: "End-to-End Churn Predictor",
      description: "Build a customer-churn model from raw data: EDA, features, model comparison, error analysis, and a written report.",
      technologies: ["Python", "scikit-learn", "Pandas"],
      difficulty: "intermediate",
    },
  },
  {
    name: "Deep Learning",
    category: "AI / Machine Learning",
    difficultyWeight: 5,
    aliases: ["neural networks", "neural network", "cnn", "rnn"],
    topics: [
      "Perceptrons, MLPs, backpropagation",
      "Loss functions and optimizers",
      "CNNs for vision; RNNs/transformers for sequences",
      "Regularization (dropout, batch norm)",
      "Transfer learning",
    ],
    practicalTasks: [
      "Implement a neural net from scratch with autograd-free NumPy",
      "Fine-tune a pretrained image classifier on a custom dataset",
    ],
    resources: [
      { title: "Neural Networks: Zero to Hero", channel: "Andrej Karpathy", url: "https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ", type: "video" },
      { title: "Deep Learning Specialization", url: "https://www.coursera.org/specializations/deep-learning", type: "course" },
    ],
  },
  {
    name: "Pandas",
    category: "Data Science",
    difficultyWeight: 2,
    aliases: ["dataframes"],
    topics: [
      "Series and DataFrame fundamentals",
      "Indexing, filtering, groupby",
      "Merging and reshaping",
      "Time-series handling",
      "Performance with larger-than-memory data",
    ],
    practicalTasks: [
      "Reproduce a pivot-table-heavy Excel report in Pandas",
      "Clean a messy real-world CSV (nulls, dtypes, duplicates) into tidy form",
    ],
    resources: [
      { title: "Pandas 10-Minute Guide", url: "https://pandas.pydata.org/docs/user_guide/10min.html", type: "documentation" },
      { title: "Pandas for Data Science - Full Course", channel: "Keith Galli", url: "https://www.youtube.com/watch?v=vmEHCJofslg", type: "video" },
    ],
  },
  {
    name: "NumPy",
    category: "Data Science",
    difficultyWeight: 2,
    aliases: ["numerical python"],
    topics: [
      "ndarrays and vectorized operations",
      "Broadcasting rules",
      "Slicing and boolean masks",
      "Random sampling",
    ],
    practicalTasks: [
      "Vectorize a slow loop-based computation and benchmark it",
    ],
    resources: [
      { title: "NumPy Absolute Beginners Guide", url: "https://numpy.org/doc/stable/user/absolute_beginners.html", type: "documentation" },
      { title: "NumPy Full Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=QUT1VHiLmmI", type: "video" },
    ],
  },
  {
    name: "scikit-learn",
    category: "AI / Machine Learning",
    difficultyWeight: 3,
    aliases: ["sklearn"],
    topics: [
      "Estimator API (fit/predict/transform)",
      "Pipelines and ColumnTransformer",
      "Cross-validation utilities",
      "Hyperparameter tuning (GridSearchCV)",
      "Metrics module deep-dive",
    ],
    practicalTasks: [
      "Wrap preprocessing + model in one Pipeline to prevent leakage",
      "Run a GridSearch over two model families and compare CV scores",
    ],
    resources: [
      { title: "scikit-learn Tutorials", url: "https://scikit-learn.org/stable/tutorial/index.html", type: "course" },
    ],
  },
  {
    name: "TensorFlow",
    category: "AI / Machine Learning",
    difficultyWeight: 4,
    aliases: ["keras", "tf"],
    topics: [
      "Keras Sequential/Functional APIs",
      "Training loops and callbacks",
      "tf.data input pipelines",
      "Saving and serving models",
    ],
    practicalTasks: [
      "Train an image classifier with transfer learning and export for serving",
    ],
    resources: [
      { title: "TensorFlow Tutorials", url: "https://www.tensorflow.org/tutorials", type: "course" },
      { title: "Deep Learning with TensorFlow", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=qFJeN9V1ZsI", type: "video" },
    ],
  },
  {
    name: "PyTorch",
    category: "AI / Machine Learning",
    difficultyWeight: 4,
    aliases: ["torch"],
    topics: [
      "Tensors and autograd",
      "nn.Module and training loops",
      "DataLoader and datasets",
      "GPU training and mixed precision",
      "Hugging Face ecosystem integration",
    ],
    practicalTasks: [
      "Write a custom Dataset/DataLoader for your own data",
      "Fine-tune a BERT-class model on a text classification task",
    ],
    resources: [
      { title: "PyTorch Tutorials", url: "https://pytorch.org/tutorials/", type: "course" },
    ],
  },
  {
    name: "Natural Language Processing",
    category: "AI / Machine Learning",
    difficultyWeight: 4,
    aliases: ["nlp", "text mining", "spacy"],
    topics: [
      "Tokenization, stemming, lemmatization",
      "TF-IDF and classical pipelines",
      "Word embeddings",
      "Transformer encoder models",
      "NER and text classification tasks",
    ],
    practicalTasks: [
      "Compare TF-IDF+LogReg vs fine-tuned transformer on the same dataset",
    ],
    resources: [
      { title: "NLP Specialization", url: "https://www.coursera.org/specializations/natural-language-processing", type: "course" },
      { title: "spaCy Course", url: "https://course.spacy.io/en", type: "course" },
    ],
  },
  {
    name: "Computer Vision",
    category: "AI / Machine Learning",
    difficultyWeight: 4,
    aliases: ["cv", "opencv", "image processing"],
    topics: [
      "Image representations and convolutions",
      "CNN architectures",
      "Object detection overview",
      "OpenCV operations",
    ],
    practicalTasks: [
      "Build a face-detection pipeline with OpenCV",
      "Train an object detector on a small custom dataset",
    ],
    resources: [
      { title: "OpenCV Course - Full Tutorial with Python", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=oXlwWbU8l2o", type: "video" },
      { title: "OpenCV Documentation", url: "https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html", type: "documentation" },
    ],
  },
  {
    name: "Large Language Models",
    category: "AI / Machine Learning",
    difficultyWeight: 4,
    aliases: ["llm", "llms", "generative ai", "genai", "gpt"],
    topics: [
      "Transformer architecture intuition",
      "Tokenization and context windows",
      "Prompting patterns (few-shot, CoT)",
      "API usage, cost, and latency trade-offs",
      "Evaluation of LLM outputs",
    ],
    practicalTasks: [
      "Build a structured-output extraction service over free text",
      "Create an eval set of 50 cases and measure prompt variants",
    ],
    resources: [
      { title: "Generative AI with LLMs", url: "https://www.coursera.org/learn/generative-ai-with-llms", type: "course" },
      { title: "ChatGPT Prompt Engineering for Developers", url: "https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/", type: "course" },
    ],
  },
  {
    name: "RAG",
    category: "AI / Machine Learning",
    difficultyWeight: 4,
    aliases: ["retrieval augmented generation", "retrieval-augmented generation", "semantic search"],
    topics: [
      "Chunking strategies",
      "Embeddings and similarity",
      "Vector stores and hybrid retrieval",
      "Reranking and grounding evaluation",
    ],
    practicalTasks: [
      "Build a doc-QA bot over your own notes with citations",
      "Measure retrieval hit-rate before and after chunking changes",
    ],
    resources: [
      { title: "Vector Databases: from Embeddings to Applications", url: "https://www.deeplearning.ai/short-courses/vector-databases-embeddings-applications/", type: "course" },
    ],
    project: {
      title: "Docs Q&A Assistant",
      description: "Build a RAG assistant over a documentation set: ingestion pipeline, vector store, reranking, and cited answers.",
      technologies: ["Large Language Models", "Vector Databases", "LangChain"],
      difficulty: "advanced",
    },
  },
  {
    name: "LangChain",
    category: "AI / Machine Learning",
    difficultyWeight: 3,
    aliases: ["langgraph", "llamaindex", "llm frameworks"],
    topics: [
      "Chains and runnables",
      "Tool calling and agents",
      "Memory and state",
      "Tracing and debugging LLM apps",
    ],
    practicalTasks: [
      "Build an agent that calls two external tools to answer questions",
    ],
    resources: [
      { title: "LangChain Documentation", url: "https://python.langchain.com/docs/introduction/", type: "documentation" },
      { title: "LangChain for LLM App Development", channel: "1LittleCoder", url: "https://www.youtube.com/playlist?list=PLZoTAELRMXVORE4VF7WQ_fAl0L1Gljtar", type: "video" },
    ],
  },
  {
    name: "Vector Databases",
    category: "Databases",
    difficultyWeight: 3,
    aliases: ["vector db", "pinecone", "weaviate", "chromadb", "embeddings store"],
    topics: [
      "ANN indexes (HNSW, IVF)",
      "Metadata filtering",
      "Distance metrics and normalization",
      "Upsert/delete lifecycle",
    ],
    practicalTasks: [
      "Benchmark recall/latency across two index types on 100k vectors",
    ],
    resources: [
      { title: "Pinecone Learning Center", url: "https://www.pinecone.io/learn/", type: "documentation" },
    ],
  },
  {
    name: "Prompt Engineering",
    category: "AI / Machine Learning",
    difficultyWeight: 2,
    aliases: ["prompting", "prompt design"],
    topics: [
      "Instruction clarity and structure",
      "Few-shot examples selection",
      "Chain-of-thought and decomposition",
      "Guardrails against injection",
    ],
    practicalTasks: [
      "Cut hallucination rate on a fixed eval set by iterating prompts only",
    ],
    resources: [
      { title: "Prompt Engineering Guide", url: "https://www.promptingguide.ai/", type: "documentation" },
    ],
  },
  {
    name: "Fine-tuning",
    category: "AI / Machine Learning",
    difficultyWeight: 5,
    aliases: ["lora", "qlora", "peft", "sft"],
    topics: [
      "When to fine-tune vs prompt/RAG",
      "Dataset curation for SFT",
      "LoRA/PEFT methods",
      "Evaluation and regression testing",
    ],
    practicalTasks: [
      "LoRA fine-tune a small open model on a curated instruction dataset",
    ],
    resources: [
      { title: "Transformers Training Docs", url: "https://huggingface.co/docs/transformers/training", type: "documentation" },
      { title: "Finetuning Large Language Models", url: "https://www.deeplearning.ai/short-courses/finetuning-large-language-models/", type: "course" },
    ],
  },
  {
    name: "MLOps",
    category: "AI / Machine Learning",
    difficultyWeight: 4,
    aliases: ["ml engineering practices", "model deployment", "model monitoring"],
    topics: [
      "Experiment tracking and reproducibility",
      "Model registries and versioning",
      "Serving options (batch, realtime)",
      "Drift detection and retraining triggers",
    ],
    practicalTasks: [
      "Track experiments and promote a model through a registry to a staging endpoint",
    ],
    resources: [
      { title: "Made With ML", url: "https://madewithml.com/", type: "course" },
    ],
  },
  {
    name: "ETL",
    category: "Data Engineering",
    difficultyWeight: 3,
    aliases: ["data pipelines", "elt", "pipeline development", "data integration"],
    topics: [
      "Extraction patterns (batch, incremental, CDC)",
      "Transformation design and idempotency",
      "Loading strategies and upserts",
      "Pipeline orchestration concepts",
      "Data quality checks",
    ],
    practicalTasks: [
      "Build an incremental ETL that safely handles late-arriving data",
      "Add row-count and null-rate quality gates with alerting",
    ],
    resources: [
      { title: "Data Engineering Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=PHsC_t0j1dU", type: "video" },
    ],
    project: {
      title: "Public API → Warehouse Pipeline",
      description: "Ingest three related public APIs daily into a warehouse with incremental loads, quality checks, and a summary dashboard table.",
      technologies: ["Python", "SQL", "Apache Airflow"],
      difficulty: "intermediate",
    },
  },
  {
    name: "Apache Spark",
    category: "Data Engineering",
    difficultyWeight: 4,
    aliases: ["spark", "pyspark"],
    topics: [
      "RDDs vs DataFrames",
      "Transformations vs actions; lazy evaluation",
      "Partitioning and shuffles",
      "Spark SQL",
      "Structured Streaming basics",
    ],
    practicalTasks: [
      "Process a 10GB+ dataset locally and tune shuffle partitions",
    ],
    resources: [
      { title: "Spark Quick Start", url: "https://spark.apache.org/docs/latest/quick-start.html", type: "documentation" },
      { title: "PySpark Big Data Tutorial", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=_C8kWso4ne4", type: "video" },
    ],
  },
  {
    name: "Apache Airflow",
    category: "Data Engineering",
    difficultyWeight: 3,
    aliases: ["airflow", "workflow orchestration", "dagster", "prefect"],
    topics: [
      "DAGs, operators, and scheduling",
      "Idempotent task design",
      "Backfills and catchups",
      "Sensor and retry patterns",
    ],
    practicalTasks: [
      "Author a DAG with dependencies, retries, and SLAs for a daily load",
    ],
    resources: [
      { title: "Airflow Tutorial", url: "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html", type: "documentation" },
    ],
  },
  {
    name: "dbt",
    category: "Data Engineering",
    difficultyWeight: 3,
    aliases: ["data build tool", "analytics engineering"],
    topics: [
      "Models, sources, and refs",
      "Tests and documentation",
      "Incremental materializations",
      "Project structure best practice",
    ],
    practicalTasks: [
      "Convert raw tables into staged marts with tests and docs generated",
    ],
    resources: [
      { title: "dbt Documentation", url: "https://docs.getdbt.com/docs/introduction", type: "documentation" },
    ],
  },
  {
    name: "Data Warehousing",
    category: "Data Engineering",
    difficultyWeight: 4,
    aliases: ["dimensional modeling", "kimball", "data modeling", "snowflake", "redshift"],
    topics: [
      "Star schemas, facts and dimensions",
      "Slowly changing dimensions",
      "Grain declaration",
      "Columnar storage and partitioning",
    ],
    practicalTasks: [
      "Design a star schema for sales data including SCD Type 2 handling",
    ],
    resources: [
      { title: "Kimball Techniques", url: "https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/", type: "documentation" },
    ],
  },
  {
    name: "Data Visualization",
    category: "Data Science",
    difficultyWeight: 2,
    aliases: ["visualization", "charts", "matplotlib", "seaborn", "plotly"],
    topics: [
      "Chart choice for the question",
      "Color, encoding, and accessibility",
      "Storytelling with dashboards",
      "Avoiding misleading axes",
    ],
    practicalTasks: [
      "Turn one analysis into a 5-chart narrative with clear takeaways",
    ],
    resources: [
      { title: "Matplotlib Tutorials", url: "https://matplotlib.org/stable/tutorials/index.html", type: "documentation" },
      { title: "Data Visualization Specialization", url: "https://www.coursera.org/specializations/data-visualization", type: "course" },
    ],
  },
  {
    name: "Tableau",
    category: "Data Science",
    difficultyWeight: 2,
    aliases: ["tableau desktop", "tableau public"],
    topics: [
      "Dimensions/measures and shelves",
      "Calculated fields and LODs",
      "Dashboard actions",
    ],
    practicalTasks: [
      "Publish an interactive sales dashboard to Tableau Public",
    ],
    resources: [
      { title: "Tableau Training Videos", url: "https://www.tableau.com/learn/training", type: "course" },
    ],
  },
  {
    name: "Power BI",
    category: "Data Science",
    difficultyWeight: 2,
    aliases: ["powerbi", "dax", "microsoft power bi"],
    topics: [
      "Power Query transformations",
      "Data model relationships",
      "DAX measures",
      "Report design",
    ],
    practicalTasks: [
      "Build a P&L report with time-intelligence DAX measures",
    ],
    resources: [
      { title: "Power BI Learning Path (Microsoft Learn)", url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi", type: "course" },
      { title: "Power BI for Data Analytics - Full Course", channel: "Avi Singh", url: "https://www.youtube.com/watch?v=FwjaHCVNBWA", type: "video" },
    ],
  },
  {
    name: "Excel",
    category: "Data Science",
    difficultyWeight: 1,
    aliases: ["spreadsheets", "google sheets", "pivot tables", "vlookup"],
    topics: [
      "Formulas and references",
      "Lookups (XLOOKUP/VLOOKUP)",
      "PivotTables",
      "Charts and conditional formatting",
    ],
    practicalTasks: [
      "Rebuild a manual monthly report as a refreshable PivotTable workbook",
    ],
    resources: [
      { title: "Excel Full Course for Beginners", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=Vl0H-qTclOg", type: "video" },
    ],
  },
  {
    name: "A/B Testing",
    category: "Data Science",
    difficultyWeight: 3,
    aliases: ["experimentation", "split testing", "causal inference"],
    topics: [
      "Hypothesis formulation and metrics",
      "Sample size and power",
      "Randomization units",
      "Reading results (p-values, CIs) honestly",
      "Novelty effects and guardrails",
    ],
    practicalTasks: [
      "Design a full experiment plan doc for a fake checkout change",
    ],
    resources: [
      { title: "A/B Testing Overview", url: "https://www.optimizely.com/optimization-glossary/ab-testing/", type: "documentation" },
    ],
  },
  {
    name: "React Native",
    category: "Mobile Development",
    difficultyWeight: 3,
    aliases: ["react-native", "rn"],
    topics: [
      "Core components and styling",
      "Navigation (React Navigation)",
      "Native device APIs and permissions",
      "Debugging on devices/emulators",
      "Expo workflow",
    ],
    practicalTasks: [
      "Build a cross-platform notes app with camera access",
      "Handle offline state gracefully in one screen",
    ],
    resources: [
      { title: "React Native Docs", url: "https://reactnative.dev/docs/getting-started", type: "documentation" },
    ],
    project: {
      title: "Cross-Platform Habit Tracker",
      description: "Ship a habit tracker to both iOS and Android with local persistence, notifications, and polished empty states.",
      technologies: ["React Native", "JavaScript", "Push Notifications"],
      difficulty: "intermediate",
    },
  },
  {
    name: "Flutter",
    category: "Mobile Development",
    difficultyWeight: 3,
    aliases: ["dart", "flutter dev"],
    topics: [
      "Widgets and composition",
      "State management options",
      "Platform channels",
    ],
    practicalTasks: [
      "Build a weather app with geolocation",
    ],
    resources: [
      { title: "Flutter Documentation", url: "https://docs.flutter.dev/", type: "documentation" },
      { title: "Dart Programming Tutorial - Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=5xlVP04905w", type: "video" },
    ],
  },
  {
    name: "Mobile UI Patterns",
    category: "Mobile Development",
    difficultyWeight: 2,
    aliases: ["mobile design", "mobile ux", "material design", "human interface guidelines"],
    topics: [
      "Touch targets and gesture conventions",
      "Platform-specific navigation patterns",
      "Responsive layouts across screen sizes",
      "Dark mode and dynamic type",
    ],
    practicalTasks: [
      "Audit an app against Material/HIG checklists and fix top issues",
    ],
    resources: [
      { title: "Material Design Guidelines", url: "https://m3.material.io/", type: "documentation" },
      { title: "Apple Human Interface Guidelines", url: "https://developer.apple.com/design/human-interface-guidelines/", type: "documentation" },
    ],
  },
  {
    name: "App Store Deployment",
    category: "Mobile Development",
    difficultyWeight: 2,
    aliases: ["play store deployment", "app release", "store submission"],
    topics: [
      "Signing, certificates, and provisioning",
      "Store listings and screenshots",
      "Phased rollout and crash monitoring",
      "Review guidelines compliance",
    ],
    practicalTasks: [
      "Release a real app through internal testing tracks end-to-end",
    ],
    resources: [
      { title: "Publish to Google Play", url: "https://developer.android.com/studio/publish", type: "documentation" },
      { title: "App Store submissions", url: "https://developer.apple.com/app-store/submissions/", type: "documentation" },
    ],
  },
  {
    name: "Offline Storage",
    category: "Mobile Development",
    difficultyWeight: 3,
    aliases: ["local persistence", "room database", "sqlite mobile", "asyncstorage"],
    topics: [
      "Local databases vs key-value stores",
      "Sync strategies and conflict resolution",
      "Caching remote data",
    ],
    practicalTasks: [
      "Make one feature fully usable in airplane mode with queued sync",
    ],
    resources: [
      { title: "Room Persistence Library", url: "https://developer.android.com/training/data-storage/room", type: "documentation" },
    ],
  },
  {
    name: "Push Notifications",
    category: "Mobile Development",
    difficultyWeight: 2,
    aliases: ["fcm", "firebase cloud messaging", "apns"],
    topics: [
      "Platform push services (FCM/APNs)",
      "Permission flows",
      "Deep linking from notifications",
    ],
    practicalTasks: [
      "Send targeted notifications from a backend you control",
    ],
    resources: [
      { title: "Firebase Cloud Messaging", url: "https://firebase.google.com/docs/cloud-messaging", type: "documentation" },
    ],
  },
  {
    name: "Networking",
    category: "Networking & Protocols",
    difficultyWeight: 3,
    aliases: ["computer networking", "tcp/ip", "dns", "http protocol", "load balancing"],
    topics: [
      "OSI/TCP-IP layers intuition",
      "IP addressing and routing basics",
      "DNS resolution flow",
      "HTTP/HTTPS, TLS handshake",
      "Load balancers and proxies",
    ],
    practicalTasks: [
      "Trace a full DNS+TLS request with packet capture or browser tools",
      "Configure a reverse proxy with TLS termination",
    ],
    resources: [
      { title: "Cloudflare Learning Center", url: "https://www.cloudflare.com/learning/", type: "documentation" },
      { title: "Computer Networking - Full Course", channel: "freeCodeCamp", url: "https://www.youtube.com/watch?v=qiQR5rTSshw", type: "video" },
    ],
  },
  {
    name: "Security Fundamentals",
    category: "Cybersecurity",
    difficultyWeight: 3,
    aliases: ["infosec basics", "security basics", "cybersecurity fundamentals"],
    topics: [
      "CIA triad and threat modeling intro",
      "Authentication vs authorization",
      "Least privilege and defense in depth",
      "Common attack categories overview",
    ],
    practicalTasks: [
      "Threat-model a small app you built (STRIDE-lite)",
    ],
    resources: [
      { title: "OWASP Top Ten", url: "https://owasp.org/www-project-top-ten/", type: "documentation" },
    ],
  },
  {
    name: "Network Security",
    category: "Cybersecurity",
    difficultyWeight: 4,
    aliases: ["firewalls", "ids/ips", "network defense"],
    topics: [
      "Segmentation and zero trust concepts",
      "Firewall rules and VPNs",
      "Traffic analysis basics",
      "Wireless security modes",
    ],
    practicalTasks: [
      "Design a segmented network for a 3-tier app with firewall rules",
    ],
    resources: [
      { title: "Cloudflare Learning - Security", url: "https://www.cloudflare.com/learning/security/what-is-network-security/", type: "documentation" },
    ],
  },
  {
    name: "Web Application Security",
    category: "Cybersecurity",
    difficultyWeight: 4,
    aliases: ["appsec", "owasp", "secure coding"],
    topics: [
      "Injection, XSS, CSRF mechanics",
      "Auth/session vulnerabilities",
      "SSRF and access-control flaws",
      "Secure dependency management",
    ],
    practicalTasks: [
      "Exploit and then fix a deliberately vulnerable app (DVWA/WebGoat)",
      "Add output encoding + CSP to kill stored XSS in a demo app",
    ],
    resources: [
      { title: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security", type: "course" },
      { title: "OWASP Top Ten", url: "https://owasp.org/www-project-top-ten/", type: "documentation" },
    ],
  },
  {
    name: "Cryptography",
    category: "Cybersecurity",
    difficultyWeight: 4,
    aliases: ["encryption", "hashing", "tls certificates"],
    topics: [
      "Symmetric vs asymmetric encryption",
      "Hash functions and MACs",
      "Key exchange and TLS",
      "Certificates and PKI",
      "Storage of secrets",
    ],
    practicalTasks: [
      "Encrypt-at-rest a file store using vetted libraries (never roll your own)",
    ],
    resources: [
      { title: "Cryptopals Crypto Challenges", url: "https://cryptopals.com/", type: "practice" },
    ],
  },
  {
    name: "Penetration Testing",
    category: "Cybersecurity",
    difficultyWeight: 5,
    aliases: ["ethical hacking", "pentesting", "red teaming", "vulnerability assessment"],
    topics: [
      "Recon and scoping rules of engagement",
      "Vulnerability scanning triage",
      "Exploitation frameworks basics",
      "Report writing",
    ],
    practicalTasks: [
      "Complete beginner boxes on TryHackMe/HackTheBox and write reports",
    ],
    resources: [
      { title: "TryHackMe Learning Paths", url: "https://tryhackme.com/", type: "practice" },
      { title: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security", type: "course" },
    ],
  },
  {
    name: "SIEM",
    category: "Cybersecurity",
    difficultyWeight: 4,
    aliases: ["splunk", "sentinel", "log analysis security", "soc operations"],
    topics: [
      "Log sources and normalization",
      "Detection rules and use cases",
      "Triage workflow and severity",
      "Dashboards for SOC metrics",
    ],
    practicalTasks: [
      "Write three detection rules from MITRE ATT&CK techniques in a lab SIEM",
    ],
    resources: [
      { title: "Microsoft Sentinel Overview", url: "https://learn.microsoft.com/en-us/azure/sentinel/overview", type: "documentation" },
    ],
  },
  {
    name: "Cloud Security",
    category: "Cybersecurity",
    difficultyWeight: 4,
    aliases: ["cloud security posture", "cspm"],
    topics: [
      "Shared responsibility model",
      "IAM hardening and audit",
      "Encryption in transit/at rest configs",
      "Misconfiguration scanning",
    ],
    practicalTasks: [
      "Audit a sandbox cloud account against CIS benchmarks and fix findings",
    ],
    resources: [
      { title: "AWS Shared Responsibility Model", url: "https://aws.amazon.com/compliance/shared-responsibility-model/", type: "documentation" },
    ],
  },
  {
    name: "Incident Response",
    category: "Cybersecurity",
    difficultyWeight: 4,
    aliases: ["incident management", "on-call", "postmortems"],
    topics: [
      "IR lifecycle (prepare/detect/respond/learn)",
      "Severity classification and comms",
      "Forensic preservation basics",
      "Blameless postmortems",
    ],
    practicalTasks: [
      "Run a tabletop exercise and produce a postmortem doc",
    ],
    resources: [
      { title: "SRE Workbook - Incident Response", url: "https://sre.google/workbook/incident-response/", type: "documentation" },
    ],
  },
  {
    name: "Compliance & Governance",
    category: "Cybersecurity",
    difficultyWeight: 3,
    aliases: ["grc", "iso 27001", "soc 2", "gdpr", "risk management"],
    topics: [
      "Frameworks landscape (SOC 2, ISO 27001, GDPR)",
      "Controls mapping and evidence",
      "Risk registers",
      "Data privacy principles",
    ],
    practicalTasks: [
      "Draft a controls-mapping spreadsheet for a mock SOC 2 Type I",
    ],
    resources: [
      { title: "NIST Cybersecurity Framework", url: "https://www.nist.gov/cyberframework", type: "documentation" },
    ],
  },
  {
    name: "Product Strategy",
    category: "Product",
    difficultyWeight: 4,
    aliases: ["product management", "product thinking", "product vision"],
    topics: [
      "Vision, strategy, and roadmap alignment",
      "Opportunity sizing",
      "Prioritization frameworks (RICE, Kano)",
      "Positioning and differentiation",
    ],
    practicalTasks: [
      "Write a one-page strategy doc for a product idea incl. sizing and moat",
    ],
    resources: [
      { title: "ProductPlan Learning Hub", url: "https://www.productplan.com/learn/", type: "documentation" },
    ],
  },
  {
    name: "User Research",
    category: "Product / UX",
    difficultyWeight: 3,
    aliases: ["user interviews", "customer discovery", "ux research"],
    topics: [
      "Interview technique and bias avoidance",
      "Survey design",
      "Synthesis (affinity mapping)",
      "Personas and JTBD",
    ],
    practicalTasks: [
      "Run 5 user interviews and synthesize into 3 actionable insights",
    ],
    resources: [
      { title: "NN/g Usability Testing 101", url: "https://www.nngroup.com/articles/usability-testing-101/", type: "documentation" },
    ],
  },
  {
    name: "Roadmap Planning",
    category: "Product",
    difficultyWeight: 3,
    aliases: ["roadmapping", "backlog management", "prioritization"],
    topics: [
      "Outcome vs output roadmaps",
      "Sequencing by dependencies and value",
      "Stakeholder communication cadence",
    ],
    practicalTasks: [
      "Build a now/next/later roadmap from research insights",
    ],
    resources: [
      { title: "ProductPlan Roadmap Guide", url: "https://www.productplan.com/learn/product-roadmap/", type: "documentation" },
    ],
  },
  {
    name: "Stakeholder Management",
    category: "Product",
    difficultyWeight: 3,
    aliases: ["stakeholder communication", "influence without authority"],
    topics: [
      "Mapping influence/interest",
      "Managing conflicting priorities",
      "Saying no with rationale",
      "Executive summaries",
    ],
    practicalTasks: [
      "Write a decision memo that aligns two disagreeing stakeholders",
    ],
    resources: [
      { title: "Improving Communication Skills", url: "https://www.coursera.org/learn/wharton-communication-skills", type: "course" },
    ],
  },
  {
    name: "Analytics",
    category: "Data Science",
    difficultyWeight: 2,
    aliases: ["product analytics", "web analytics", "google analytics", "amplitude", "mixpanel"],
    topics: [
      "Event taxonomy and instrumentation",
      "Funnels and retention curves",
      "North-star and guardrail metrics",
      "Dashboard hygiene",
    ],
    practicalTasks: [
      "Define an event schema and build a funnel + retention view",
    ],
    resources: [
      { title: "Google Analytics Academy", url: "https://analytics.google.com/analytics/academy/", type: "course" },
    ],
  },
  {
    name: "Agile & Scrum",
    category: "Methodologies",
    difficultyWeight: 1,
    aliases: ["agile", "scrum", "kanban", "sprint planning"],
    topics: [
      "Scrum roles, events, artifacts",
      "Backlog refinement",
      "Estimation approaches",
      "Kanban flow and WIP limits",
    ],
    practicalTasks: [
      "Facilitate a full sprint cycle in a student/team project",
    ],
    resources: [
      { title: "The Scrum Guide", url: "https://scrumguides.org/", type: "documentation" },
    ],
  },
  {
    name: "Market Research",
    category: "Product",
    difficultyWeight: 2,
    aliases: ["competitive analysis", "market sizing"],
    topics: [
      "Competitive teardown method",
      "TAM/SAM/SOM estimation",
      "Pricing signals",
    ],
    practicalTasks: [
      "Produce a teardown of 3 competitors with pricing and gaps",
    ],
    resources: [],
  },
  {
    name: "Business Modeling",
    category: "Product",
    difficultyWeight: 3,
    aliases: ["business strategy", "unit economics"],
    topics: [
      "Value proposition canvas",
      "Revenue models and unit economics",
      "Cost structures",
    ],
    practicalTasks: [
      "Model unit economics for a subscription idea in a spreadsheet",
    ],
    resources: [],
  },
  {
    name: "Figma",
    category: "Tools & Collaboration",
    difficultyWeight: 2,
    aliases: ["figma prototyping", "sketch", "adobe xd"],
    topics: [
      "Frames, auto layout, components",
      "Variants and component properties",
      "Prototyping flows",
      "Developer handoff",
    ],
    practicalTasks: [
      "Rebuild an existing app screen with auto layout + variants",
      "Create a clickable prototype of a 5-screen flow",
    ],
    resources: [
      { title: "Figma Resource Library", url: "https://www.figma.com/resource-library/", type: "documentation" },
      { title: "Figma Help Center", url: "https://help.figma.com/hc/en-us", type: "documentation" },
    ],
  },
  {
    name: "Wireframing & Prototyping",
    category: "UX Design",
    difficultyWeight: 2,
    aliases: ["wireframes", "prototyping", "lo-fi design"],
    topics: [
      "Low-fi sketching speed",
      "Information hierarchy on screens",
      "Flow diagrams",
      "Fidelity progression",
    ],
    practicalTasks: [
      "Sketch 10 solutions before opening any tool; pick one to wireframe",
    ],
    resources: [
      { title: "Figma Resource Library", url: "https://www.figma.com/resource-library/", type: "documentation" },
    ],
  },
  {
    name: "Interaction Design",
    category: "UX Design",
    difficultyWeight: 3,
    aliases: ["ixd", "microinteractions"],
    topics: [
      "Affordances and signifiers",
      "Feedback and state design",
      "Motion principles for UI",
      "Error prevention patterns",
    ],
    practicalTasks: [
      "Redesign one flow's error/loading/success states completely",
    ],
    resources: [
      { title: "Interaction Design Foundation Literature", url: "https://www.interaction-design.org/literature/", type: "documentation" },
    ],
  },
  {
    name: "Usability Testing",
    category: "UX Design",
    difficultyWeight: 3,
    aliases: ["usability evaluation", "user testing"],
    topics: [
      "Task script design",
      "Moderated vs unmoderated",
      "Note-taking and severity rating",
      "Reporting findings",
    ],
    practicalTasks: [
      "Run 5 moderated tests on your prototype; fix top 3 issues",
    ],
    resources: [
      { title: "NN/g Usability Testing 101", url: "https://www.nngroup.com/articles/usability-testing-101/", type: "documentation" },
    ],
  },
  {
    name: "Design Systems",
    category: "UX Design",
    difficultyWeight: 3,
    aliases: ["component library design", "design tokens"],
    topics: [
      "Tokens (color, type, spacing)",
      "Component anatomy and variants",
      "Documentation and governance",
    ],
    practicalTasks: [
      "Extract a mini design system (10 components) from a project",
    ],
    resources: [
      { title: "Design Systems (Figma)", url: "https://www.designsystems.com/", type: "documentation" },
    ],
  },
  {
    name: "Visual Design",
    category: "UX Design",
    difficultyWeight: 3,
    aliases: ["ui design", "typography", "color theory"],
    topics: [
      "Type scale and hierarchy",
      "Color systems and contrast",
      "Spacing and grids",
      "Iconography basics",
    ],
    practicalTasks: [
      "Improve contrast/type hierarchy of a real page and document changes",
    ],
    resources: [
      { title: "Material Design Guidelines", url: "https://m3.material.io/styles/typography/overview", type: "documentation" },
    ],
  },
  {
    name: "Accessibility",
    category: "Web Technologies",
    difficultyWeight: 2,
    aliases: ["a11y", "wcag", "accessible design"],
    topics: [
      "WCAG principles and levels",
      "Semantic HTML and ARIA when needed",
      "Keyboard navigation and focus",
      "Screen reader testing basics",
    ],
    practicalTasks: [
      "Navigate your app keyboard-only and fix every trap",
      "Run axe/Lighthouse audits to zero critical issues",
    ],
    resources: [
      { title: "Learn Accessibility (web.dev)", url: "https://web.dev/learn/accessibility", type: "course" },
    ],
  },
  {
    name: "Responsive Design",
    category: "Web Technologies",
    difficultyWeight: 2,
    aliases: ["mobile first", "responsive web design", "breakpoints"],
    topics: [
      "Mobile-first strategy",
      "Fluid layouts and container queries",
      "Media queries and breakpoints",
      "Images and performance",
    ],
    practicalTasks: [
      "Make a desktop-only page fluid from 320px up with no horizontal scroll",
    ],
    resources: [
      { title: "Learn Design (web.dev)", url: "https://web.dev/learn/design", type: "course" },
      { title: "Responsive Web Design Certification", url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/", type: "course" },
    ],
  },
  {
    name: "Web Performance",
    category: "Web Technologies",
    difficultyWeight: 3,
    aliases: ["performance optimization", "core web vitals", "page speed"],
    topics: [
      "Critical rendering path",
      "LCP/CLS/INP optimization",
      "Bundle size and code splitting",
      "Image and font strategies",
      "Caching headers",
    ],
    practicalTasks: [
      "Take a slow page from red to green Core Web Vitals and document wins",
    ],
    resources: [
      { title: "Learn Performance (web.dev)", url: "https://web.dev/learn/performance", type: "course" },
    ],
  },
  {
    name: "Information Architecture",
    category: "UX Design",
    difficultyWeight: 3,
    aliases: ["ia", "content architecture", "navigation design"],
    topics: [
      "Card sorting methods",
      "Taxonomies and labeling",
      "Navigation structures",
    ],
    practicalTasks: [
      "Card-sort 40 items and rebuild a site nav from results",
    ],
    resources: [],
  },
  {
    name: "Motion Design",
    category: "UX Design",
    difficultyWeight: 2,
    aliases: ["animation ui", "motion ui"],
    topics: [
      "Easing and duration standards",
      "Choreography of transitions",
      "Reduced-motion accessibility",
    ],
    practicalTasks: [
      "Add purposeful motion to one flow honoring prefers-reduced-motion",
    ],
    resources: [],
  },
]
