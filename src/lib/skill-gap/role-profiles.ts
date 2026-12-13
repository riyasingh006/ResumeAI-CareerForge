import type { ProficiencyLevel, SkillImportance } from "./types"

export interface RoleSkillDef {
  skill: string
  importance: SkillImportance
  targetLevel: ProficiencyLevel
  prerequisites?: string[]
}

export interface RoleCertification {
  name: string
  issuer: string
  url: string
  difficulty: "beginner" | "intermediate" | "advanced"
}

export interface RoleProject {
  title: string
  description: string
  technologies: string[]
  difficulty: "beginner" | "intermediate" | "advanced"
}

export interface RoleProfile {
  id: string
  title: string
  aliases: string[]
  summary: string
  skills: RoleSkillDef[]
  certifications: RoleCertification[]
  projects: RoleProject[]
  codingInterviewFocus: boolean
}

export const ROLE_PROFILES: RoleProfile[] = [
  {
    id: "frontend-developer",
    title: "Frontend Developer",
    aliases: ["frontend dev", "front end developer", "frontend engineer", "web developer", "ui developer"],
    summary:
      "Builds user-facing web interfaces with a focus on component architecture, accessibility, and performance.",
    codingInterviewFocus: true,
    skills: [
      { skill: "HTML & CSS", importance: "core", targetLevel: "advanced" },
      { skill: "JavaScript", importance: "core", targetLevel: "advanced", prerequisites: ["HTML & CSS"] },
      { skill: "React", importance: "core", targetLevel: "advanced", prerequisites: ["JavaScript"] },
      { skill: "Responsive Design", importance: "core", targetLevel: "intermediate", prerequisites: ["HTML & CSS"] },
      { skill: "Git", importance: "core", targetLevel: "intermediate" },
      { skill: "TypeScript", importance: "important", targetLevel: "intermediate", prerequisites: ["JavaScript"] },
      { skill: "REST APIs", importance: "important", targetLevel: "intermediate" },
      { skill: "Redux", importance: "important", targetLevel: "intermediate", prerequisites: ["React"] },
      { skill: "Jest", importance: "important", targetLevel: "intermediate", prerequisites: ["JavaScript"] },
      { skill: "Accessibility", importance: "important", targetLevel: "intermediate", prerequisites: ["HTML & CSS"] },
      { skill: "Tailwind CSS", importance: "optional", targetLevel: "beginner", prerequisites: ["HTML & CSS"] },
      { skill: "Next.js", importance: "optional", targetLevel: "intermediate", prerequisites: ["React"] },
      { skill: "Web Performance", importance: "optional", targetLevel: "beginner", prerequisites: ["JavaScript"] },
    ],
    certifications: [
      { name: "Meta Front-End Developer Professional Certificate", issuer: "Meta / Coursera", url: "https://www.coursera.org/professional-certificates/meta-front-end-developer", difficulty: "beginner" },
      { name: "JavaScript Algorithms and Data Structures Certification", issuer: "freeCodeCamp", url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/", difficulty: "beginner" },
    ],
    projects: [
      { title: "Analytics Dashboard SPA", description: "Build a dashboard with charts, filters, saved views, and full loading/error/empty states against a real API.", technologies: ["React", "TypeScript", "REST APIs"], difficulty: "intermediate" },
      { title: "Accessible Marketing Site", description: "Ship a responsive marketing site scoring 95+ on Lighthouse for accessibility and performance.", technologies: ["HTML & CSS", "Accessibility", "Web Performance"], difficulty: "beginner" },
      { title: "Reusable Component Library", description: "Create a documented UI component library (10+ components) with variants, tests, and a demo playground.", technologies: ["React", "Tailwind CSS", "Jest"], difficulty: "advanced" },
    ],
  },
  {
    id: "backend-developer",
    title: "Backend Developer",
    aliases: ["backend dev", "back end developer", "backend engineer", "api developer"],
    summary:
      "Designs and operates the server side of products: APIs, data models, auth, caching, and reliability.",
    codingInterviewFocus: true,
    skills: [
      { skill: "Node.js", importance: "core", targetLevel: "advanced" },
      { skill: "SQL", importance: "core", targetLevel: "advanced" },
      { skill: "REST APIs", importance: "core", targetLevel: "advanced" },
      { skill: "Authentication & Security", importance: "core", targetLevel: "intermediate", prerequisites: ["REST APIs"] },
      { skill: "Git", importance: "core", targetLevel: "intermediate" },
      { skill: "PostgreSQL", importance: "important", targetLevel: "intermediate", prerequisites: ["SQL"] },
      { skill: "Docker", importance: "important", targetLevel: "intermediate" },
      { skill: "Redis", importance: "important", targetLevel: "intermediate", prerequisites: ["REST APIs"] },
      { skill: "CI/CD", importance: "important", targetLevel: "intermediate", prerequisites: ["Git"] },
      { skill: "Jest", importance: "important", targetLevel: "intermediate", prerequisites: ["Node.js"] },
      { skill: "Kafka", importance: "optional", targetLevel: "beginner" },
      { skill: "Microservices", importance: "optional", targetLevel: "intermediate", prerequisites: ["REST APIs", "Docker"] },
      { skill: "GraphQL", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "AWS Certified Developer - Associate", issuer: "Amazon Web Services", url: "https://aws.amazon.com/certification/certified-developer-associate/", difficulty: "intermediate" },
      { name: "MongoDB Associate Developer", issuer: "MongoDB", url: "https://learn.mongodb.com/", difficulty: "intermediate" },
    ],
    projects: [
      { title: "Production-Grade REST API", description: "Build an API with JWT auth, validation, pagination, rate limiting, integration tests, and Dockerized local setup.", technologies: ["Node.js", "PostgreSQL", "Authentication & Security"], difficulty: "intermediate" },
      { title: "Cached URL Shortener", description: "Implement a shortener with Redis caching, click analytics, and token-bucket rate limiting.", technologies: ["Redis", "Node.js", "Docker"], difficulty: "intermediate" },
      { title: "Event-Driven Order System", description: "Split checkout into two services communicating over Kafka with idempotent consumers.", technologies: ["Kafka", "Microservices", "Docker"], difficulty: "advanced" },
    ],
  },
  {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    aliases: ["fullstack developer", "full stack engineer", "full-stack dev"],
    summary:
      "Ships features end-to-end across frontend, backend, database, and deployment.",
    codingInterviewFocus: true,
    skills: [
      { skill: "JavaScript", importance: "core", targetLevel: "advanced" },
      { skill: "React", importance: "core", targetLevel: "intermediate", prerequisites: ["JavaScript"] },
      { skill: "Node.js", importance: "core", targetLevel: "intermediate" },
      { skill: "SQL", importance: "core", targetLevel: "intermediate" },
      { skill: "REST APIs", importance: "core", targetLevel: "intermediate" },
      { skill: "Git", importance: "core", targetLevel: "intermediate" },
      { skill: "Express", importance: "important", targetLevel: "intermediate", prerequisites: ["Node.js"] },
      { skill: "TypeScript", importance: "important", targetLevel: "intermediate", prerequisites: ["JavaScript"] },
      { skill: "Docker", importance: "important", targetLevel: "beginner" },
      { skill: "CI/CD", importance: "important", targetLevel: "beginner", prerequisites: ["Git"] },
      { skill: "MongoDB", importance: "optional", targetLevel: "intermediate" },
      { skill: "PostgreSQL", importance: "optional", targetLevel: "intermediate", prerequisites: ["SQL"] },
      { skill: "Next.js", importance: "optional", targetLevel: "intermediate", prerequisites: ["React"] },
      { skill: "AWS", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Meta Back-End Developer Professional Certificate", issuer: "Meta / Coursera", url: "https://www.coursera.org/professional-certificates/meta-back-end-developer", difficulty: "beginner" },
      { name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", url: "https://aws.amazon.com/certification/certified-cloud-practitioner/", difficulty: "beginner" },
    ],
    projects: [
      { title: "SaaS Starter Kit", description: "Build a multi-user app with auth, roles, CRUD, file uploads, emails, and one-command deploy.", technologies: ["React", "Node.js", "PostgreSQL"], difficulty: "intermediate" },
      { title: "Realtime Chat App", description: "Ship a chat with rooms, presence, typing indicators, and message history persistence.", technologies: ["JavaScript", "WebSockets", "MongoDB"], difficulty: "intermediate" },
      { title: "TypeScript Monorepo Product", description: "Deliver a typed monorepo (shared types, API, web client) with CI running tests on every push.", technologies: ["TypeScript", "CI/CD", "Docker"], difficulty: "advanced" },
    ],
  },
  {
    id: "devops-engineer",
    title: "DevOps Engineer",
    aliases: ["devops", "platform engineer", "infrastructure engineer"],
    summary:
      "Automates build, release, and infrastructure so software ships safely and repeatedly.",
    codingInterviewFocus: false,
    skills: [
      { skill: "Linux", importance: "core", targetLevel: "advanced" },
      { skill: "Docker", importance: "core", targetLevel: "advanced" },
      { skill: "Kubernetes", importance: "core", targetLevel: "advanced", prerequisites: ["Docker", "Linux"] },
      { skill: "CI/CD", importance: "core", targetLevel: "advanced", prerequisites: ["Git"] },
      { skill: "Terraform", importance: "core", targetLevel: "intermediate" },
      { skill: "Git", importance: "core", targetLevel: "intermediate" },
      { skill: "Shell Scripting", importance: "important", targetLevel: "intermediate", prerequisites: ["Linux"] },
      { skill: "AWS", importance: "important", targetLevel: "intermediate" },
      { skill: "Prometheus", importance: "important", targetLevel: "intermediate", prerequisites: ["Docker"] },
      { skill: "Ansible", importance: "optional", targetLevel: "intermediate", prerequisites: ["Linux"] },
      { skill: "Helm", importance: "optional", targetLevel: "intermediate", prerequisites: ["Kubernetes"] },
      { skill: "Python", importance: "optional", targetLevel: "beginner" },
      { skill: "Jenkins", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Certified Kubernetes Administrator (CKA)", issuer: "CNCF / Linux Foundation", url: "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/", difficulty: "advanced" },
      { name: "HashiCorp Certified: Terraform Associate", issuer: "HashiCorp", url: "https://developer.hashicorp.com/certifications/infrastructure-automation", difficulty: "intermediate" },
      { name: "AWS Certified DevOps Engineer - Professional", issuer: "Amazon Web Services", url: "https://aws.amazon.com/certification/certified-devops-engineer-professional/", difficulty: "advanced" },
    ],
    projects: [
      { title: "GitOps Homelab Cluster", description: "Provision a K8s cluster with Terraform, deploy apps via GitOps-style pipelines, and manage secrets properly.", technologies: ["Kubernetes", "Terraform", "CI/CD"], difficulty: "advanced" },
      { title: "Observability Stack", description: "Stand up Prometheus + Grafana with dashboards, SLO alerts, and a tested escalation runbook.", technologies: ["Prometheus", "Grafana", "Monitoring & Observability"], difficulty: "intermediate" },
      { title: "Zero-Downtime Release Pipeline", description: "Implement canary deploys with automated rollback on error-budget burn.", technologies: ["CI/CD", "Docker", "Prometheus"], difficulty: "advanced" },
    ],
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    aliases: ["data science", "ds"],
    summary:
      "Turns data into decisions with statistics, modeling, and clear communication of findings.",
    codingInterviewFocus: true,
    skills: [
      { skill: "Python", importance: "core", targetLevel: "advanced" },
      { skill: "SQL", importance: "core", targetLevel: "advanced" },
      { skill: "Statistics", importance: "core", targetLevel: "advanced" },
      { skill: "Machine Learning", importance: "core", targetLevel: "advanced", prerequisites: ["Python", "Statistics"] },
      { skill: "Pandas", importance: "core", targetLevel: "intermediate", prerequisites: ["Python"] },
      { skill: "NumPy", importance: "important", targetLevel: "intermediate", prerequisites: ["Python"] },
      { skill: "scikit-learn", importance: "important", targetLevel: "intermediate", prerequisites: ["Machine Learning"] },
      { skill: "Data Visualization", importance: "important", targetLevel: "intermediate", prerequisites: ["Pandas"] },
      { skill: "A/B Testing", importance: "important", targetLevel: "intermediate", prerequisites: ["Statistics"] },
      { skill: "Deep Learning", importance: "optional", targetLevel: "beginner", prerequisites: ["Machine Learning"] },
      { skill: "Apache Spark", importance: "optional", targetLevel: "beginner" },
      { skill: "Tableau", importance: "optional", targetLevel: "beginner" },
      { skill: "Excel", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Google Advanced Data Analytics Professional Certificate", issuer: "Google / Coursera", url: "https://www.coursera.org/professional-certificates/google-advanced-data-analytics", difficulty: "intermediate" },
      { name: "IBM Data Science Professional Certificate", issuer: "IBM / Coursera", url: "https://www.coursera.org/professional-certificates/ibm-data-science", difficulty: "beginner" },
    ],
    projects: [
      { title: "Churn Prediction Study", description: "Take a telecom churn dataset from raw CSV to validated model with error analysis and a business recommendation memo.", technologies: ["Python", "scikit-learn", "Statistics"], difficulty: "intermediate" },
      { title: "A/B Test Analysis Report", description: "Analyze a public experiment dataset: power check, results with confidence intervals, and caveats.", technologies: ["A/B Testing", "Statistics", "Pandas"], difficulty: "intermediate" },
      { title: "Storytelling Dashboard", description: "Convert an analysis into a 5-chart executive narrative with clear takeaways per chart.", technologies: ["Data Visualization", "Tableau"], difficulty: "beginner" },
    ],
  },
  {
    id: "machine-learning-engineer",
    title: "Machine Learning Engineer",
    aliases: ["ml engineer", "mle", "ml dev"],
    summary:
      "Puts models into production reliably: training pipelines, serving, monitoring, and retraining.",
    codingInterviewFocus: true,
    skills: [
      { skill: "Python", importance: "core", targetLevel: "advanced" },
      { skill: "Machine Learning", importance: "core", targetLevel: "advanced", prerequisites: ["Python"] },
      { skill: "Deep Learning", importance: "core", targetLevel: "intermediate", prerequisites: ["Machine Learning"] },
      { skill: "PyTorch", importance: "core", targetLevel: "intermediate", prerequisites: ["Deep Learning"] },
      { skill: "MLOps", importance: "core", targetLevel: "intermediate", prerequisites: ["Python", "Docker"] },
      { skill: "SQL", importance: "important", targetLevel: "intermediate" },
      { skill: "Docker", importance: "important", targetLevel: "intermediate" },
      { skill: "ETL", importance: "important", targetLevel: "intermediate", prerequisites: ["Python"] },
      { skill: "TensorFlow", importance: "optional", targetLevel: "intermediate", prerequisites: ["Deep Learning"] },
      { skill: "Natural Language Processing", importance: "optional", targetLevel: "intermediate", prerequisites: ["Machine Learning"] },
      { skill: "Kubernetes", importance: "optional", targetLevel: "beginner", prerequisites: ["Docker"] },
      { skill: "AWS", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Google Cloud Professional Machine Learning Engineer", issuer: "Google Cloud", url: "https://cloud.google.com/learn/certification/machine-learning-engineer", difficulty: "advanced" },
      { name: "AWS Certified Machine Learning - Specialty", issuer: "Amazon Web Services", url: "https://aws.amazon.com/certification/certified-machine-learning-specialty/", difficulty: "advanced" },
    ],
    projects: [
      { title: "Model Serving API", description: "Wrap a trained model in a containerized API with input validation, latency logging, and load test.", technologies: ["Python", "Docker", "MLOps"], difficulty: "intermediate" },
      { title: "Retraining Pipeline with Drift Detection", description: "Automate data validation, training, evaluation gates, and registry promotion on schedule.", technologies: ["MLOps", "ETL", "Apache Airflow"], difficulty: "advanced" },
      { title: "Transformer Text Classifier", description: "Fine-tune a pretrained transformer on your own labeled dataset and beat a TF-IDF baseline.", technologies: ["PyTorch", "Natural Language Processing"], difficulty: "advanced" },
    ],
  },
  {
    id: "ai-ml-engineer",
    title: "AI/ML Engineer",
    aliases: ["ai engineer", "genai engineer", "llm engineer", "artificial intelligence engineer"],
    summary:
      "Builds LLM-powered applications: retrieval, agents, evaluation, and safe deployment of generative systems.",
    codingInterviewFocus: true,
    skills: [
      { skill: "Python", importance: "core", targetLevel: "advanced" },
      { skill: "Machine Learning", importance: "core", targetLevel: "advanced", prerequisites: ["Python"] },
      { skill: "Large Language Models", importance: "core", targetLevel: "intermediate", prerequisites: ["Machine Learning"] },
      { skill: "RAG", importance: "core", targetLevel: "intermediate", prerequisites: ["Large Language Models"] },
      { skill: "Prompt Engineering", importance: "core", targetLevel: "intermediate" },
      { skill: "LangChain", importance: "important", targetLevel: "intermediate", prerequisites: ["Large Language Models"] },
      { skill: "Vector Databases", importance: "important", targetLevel: "intermediate", prerequisites: ["RAG"] },
      { skill: "Natural Language Processing", importance: "important", targetLevel: "intermediate", prerequisites: ["Machine Learning"] },
      { skill: "PyTorch", importance: "important", targetLevel: "intermediate", prerequisites: ["Deep Learning"] },
      { skill: "Deep Learning", importance: "important", targetLevel: "intermediate", prerequisites: ["Machine Learning"] },
      { skill: "Fine-tuning", importance: "optional", targetLevel: "intermediate", prerequisites: ["PyTorch"] },
      { skill: "MLOps", importance: "optional", targetLevel: "intermediate" },
      { skill: "Docker", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Databricks Certified Generative AI Engineer Associate", issuer: "Databricks", url: "https://www.databricks.com/learn/certification/generative-ai-engineer-associate", difficulty: "intermediate" },
      { name: "Generative AI with LLMs", issuer: "AWS + DeepLearning.AI / Coursera", url: "https://www.coursera.org/learn/generative-ai-with-llms", difficulty: "intermediate" },
    ],
    projects: [
      { title: "Cited Docs Q&A Assistant", description: "RAG assistant over real documentation with chunking experiments, reranking, and answer citations.", technologies: ["RAG", "Vector Databases", "LangChain"], difficulty: "advanced" },
      { title: "Tool-Using Agent", description: "Agent that plans and calls two external tools (search + calculator) with tracing and guardrails.", technologies: ["LangChain", "Large Language Models"], difficulty: "intermediate" },
      { title: "LLM Eval Harness", description: "Build a 50-case eval set; measure hallucination and format-compliance across prompt variants.", technologies: ["Prompt Engineering", "Large Language Models"], difficulty: "intermediate" },
    ],
  },
  {
    id: "cloud-architect",
    title: "Cloud Architect",
    aliases: ["cloud engineer", "solutions architect", "cloud infrastructure architect"],
    summary:
      "Designs cloud systems for scale, cost, security, and resilience across providers.",
    codingInterviewFocus: false,
    skills: [
      { skill: "AWS", importance: "core", targetLevel: "advanced" },
      { skill: "System Design", importance: "core", targetLevel: "advanced", prerequisites: ["Networking"] },
      { skill: "Networking", importance: "core", targetLevel: "intermediate" },
      { skill: "Security Fundamentals", importance: "core", targetLevel: "intermediate" },
      { skill: "Terraform", importance: "core", targetLevel: "intermediate" },
      { skill: "Docker", importance: "important", targetLevel: "intermediate" },
      { skill: "Kubernetes", importance: "important", targetLevel: "intermediate", prerequisites: ["Docker"] },
      { skill: "Linux", importance: "important", targetLevel: "intermediate" },
      { skill: "Azure", importance: "important", targetLevel: "beginner" },
      { skill: "GCP", importance: "important", targetLevel: "beginner" },
      { skill: "CI/CD", importance: "optional", targetLevel: "intermediate", prerequisites: ["Git"] },
      { skill: "Monitoring & Observability", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "AWS Certified Solutions Architect - Associate", issuer: "Amazon Web Services", url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/", difficulty: "intermediate" },
      { name: "Microsoft Certified: Azure Administrator Associate (AZ-104)", issuer: "Microsoft", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/", difficulty: "intermediate" },
      { name: "Google Cloud Associate Cloud Engineer", issuer: "Google Cloud", url: "https://cloud.google.com/learn/certification/cloud-engineer", difficulty: "intermediate" },
    ],
    projects: [
      { title: "Multi-Tier HA Architecture in AWS", description: "Provision a load-balanced, auto-scaling 3-tier app across two AZs entirely with Terraform.", technologies: ["AWS", "Terraform", "Networking"], difficulty: "advanced" },
      { title: "Disaster Recovery Plan", description: "Write RTO/RPO-driven DR plan for a sample product and rehearse a region-failover drill.", technologies: ["System Design", "AWS"], difficulty: "intermediate" },
      { title: "Cost Optimization Review", description: "Audit a sandbox account: right-size instances, add lifecycle policies, and report projected savings.", technologies: ["AWS", "GCP"], difficulty: "beginner" },
    ],
  },
  {
    id: "mobile-developer",
    title: "Mobile Developer",
    aliases: ["mobile dev", "app developer", "ios developer", "android developer"],
    summary:
      "Creates native-quality mobile experiences, from offline-first data to store releases.",
    codingInterviewFocus: true,
    skills: [
      { skill: "React Native", importance: "core", targetLevel: "advanced", prerequisites: ["JavaScript"] },
      { skill: "JavaScript", importance: "core", targetLevel: "intermediate" },
      { skill: "Mobile UI Patterns", importance: "core", targetLevel: "intermediate" },
      { skill: "App Store Deployment", importance: "core", targetLevel: "intermediate", prerequisites: ["React Native"] },
      { skill: "REST APIs", importance: "core", targetLevel: "intermediate" },
      { skill: "Git", importance: "core", targetLevel: "intermediate" },
      { skill: "Offline Storage", importance: "important", targetLevel: "intermediate", prerequisites: ["React Native"] },
      { skill: "Push Notifications", importance: "important", targetLevel: "intermediate", prerequisites: ["React Native"] },
      { skill: "Swift", importance: "optional", targetLevel: "beginner" },
      { skill: "Kotlin", importance: "optional", targetLevel: "beginner" },
      { skill: "Flutter", importance: "optional", targetLevel: "beginner" },
      { skill: "TypeScript", importance: "optional", targetLevel: "beginner", prerequisites: ["JavaScript"] },
    ],
    certifications: [
      { name: "Meta Android Developer Professional Certificate", issuer: "Meta / Coursera", url: "https://www.coursera.org/professional-certificates/meta-android-developer", difficulty: "beginner" },
      { name: "Meta iOS Developer Professional Certificate", issuer: "Meta / Coursera", url: "https://www.coursera.org/professional-certificates/meta-ios-developer", difficulty: "beginner" },
    ],
    projects: [
      { title: "Store-Shipped Habit Tracker", description: "Release a polished habit tracker through internal testing tracks on both stores.", technologies: ["React Native", "App Store Deployment"], difficulty: "intermediate" },
      { title: "Offline-First Notes App", description: "Notes that work fully offline with queued sync and conflict-safe merging.", technologies: ["Offline Storage", "React Native"], difficulty: "advanced" },
      { title: "Location Journal with Push", description: "Photo journal using camera, geolocation, and targeted push reminders.", technologies: ["Push Notifications", "Mobile UI Patterns"], difficulty: "intermediate" },
    ],
  },
  {
    id: "data-engineer",
    title: "Data Engineer",
    aliases: ["data engineering", "analytics engineer", "big data engineer"],
    summary:
      "Builds reliable pipelines and warehouses that make analytics and ML possible at scale.",
    codingInterviewFocus: true,
    skills: [
      { skill: "Python", importance: "core", targetLevel: "advanced" },
      { skill: "SQL", importance: "core", targetLevel: "advanced" },
      { skill: "ETL", importance: "core", targetLevel: "advanced", prerequisites: ["Python"] },
      { skill: "Data Warehousing", importance: "core", targetLevel: "intermediate", prerequisites: ["SQL"] },
      { skill: "Apache Spark", importance: "important", targetLevel: "intermediate", prerequisites: ["Python"] },
      { skill: "Apache Airflow", importance: "important", targetLevel: "intermediate", prerequisites: ["ETL"] },
      { skill: "Kafka", importance: "important", targetLevel: "beginner" },
      { skill: "AWS", importance: "important", targetLevel: "intermediate" },
      { skill: "Docker", importance: "important", targetLevel: "beginner" },
      { skill: "PostgreSQL", importance: "important", targetLevel: "intermediate", prerequisites: ["SQL"] },
      { skill: "dbt", importance: "optional", targetLevel: "intermediate", prerequisites: ["SQL"] },
      { skill: "MongoDB", importance: "optional", targetLevel: "beginner" },
      { skill: "Scala", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Google Cloud Professional Data Engineer", issuer: "Google Cloud", url: "https://cloud.google.com/learn/certification/data-engineer", difficulty: "advanced" },
      { name: "Databricks Certified Data Engineer Associate", issuer: "Databricks", url: "https://www.databricks.com/learn/certification/data-engineer-associate", difficulty: "intermediate" },
    ],
    projects: [
      { title: "API-to-Warehouse Batch Pipeline", description: "Daily incremental loads from three public APIs into a star schema with quality gates and backfills.", technologies: ["ETL", "Apache Airflow", "SQL"], difficulty: "intermediate" },
      { title: "Streaming Analytics Pipeline", description: "Ingest events via Kafka, process with Spark Structured Streaming, and serve live aggregates.", technologies: ["Kafka", "Apache Spark"], difficulty: "advanced" },
      { title: "Medallion Lakehouse with dbt", description: "Bronze/silver/gold layers with dbt models, tests, and generated docs.", technologies: ["dbt", "Data Warehousing"], difficulty: "intermediate" },
    ],
  },
  {
    id: "site-reliability-engineer",
    title: "Site Reliability Engineer",
    aliases: ["sre", "reliability engineer", "production engineer"],
    summary:
      "Keeps services healthy with SLOs, observability, capacity planning, and incident excellence.",
    codingInterviewFocus: true,
    skills: [
      { skill: "Linux", importance: "core", targetLevel: "advanced" },
      { skill: "Monitoring & Observability", importance: "core", targetLevel: "advanced", prerequisites: ["Linux"] },
      { skill: "Docker", importance: "core", targetLevel: "intermediate" },
      { skill: "Kubernetes", importance: "core", targetLevel: "intermediate", prerequisites: ["Docker"] },
      { skill: "Incident Response", importance: "core", targetLevel: "intermediate" },
      { skill: "Networking", importance: "important", targetLevel: "intermediate" },
      { skill: "Shell Scripting", importance: "important", targetLevel: "intermediate", prerequisites: ["Linux"] },
      { skill: "Python", importance: "important", targetLevel: "intermediate" },
      { skill: "Terraform", importance: "important", targetLevel: "intermediate" },
      { skill: "AWS", importance: "important", targetLevel: "intermediate" },
      { skill: "Prometheus", importance: "important", targetLevel: "intermediate" },
      { skill: "CI/CD", importance: "important", targetLevel: "intermediate", prerequisites: ["Git"] },
      { skill: "Go", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Google Cloud Professional Cloud DevOps Engineer", issuer: "Google Cloud", url: "https://cloud.google.com/learn/certification/cloud-devops-engineer", difficulty: "advanced" },
      { name: "Certified Kubernetes Administrator (CKA)", issuer: "CNCF / Linux Foundation", url: "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/", difficulty: "advanced" },
    ],
    projects: [
      { title: "Golden Signals + SLO Platform", description: "Instrument a demo service, define SLIs/SLOs, and alert on error-budget burn.", technologies: ["Monitoring & Observability", "Prometheus", "Grafana"], difficulty: "intermediate" },
      { title: "Incident Drill Program", description: "Run three tabletop/live incident drills with postmortems and tracked follow-ups.", technologies: ["Incident Response"], difficulty: "intermediate" },
      { title: "Auto-Remediation Bot", description: "Bot that detects common failure modes and applies safe fixes with human approval gates.", technologies: ["Python", "Kubernetes", "Monitoring & Observability"], difficulty: "advanced" },
    ],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    aliases: ["pm", "product owner", "technical product manager"],
    summary:
      "Owns the what and why: discovery, prioritization, alignment, and outcome measurement.",
    codingInterviewFocus: false,
    skills: [
      { skill: "Product Strategy", importance: "core", targetLevel: "advanced" },
      { skill: "User Research", importance: "core", targetLevel: "intermediate" },
      { skill: "Roadmap Planning", importance: "core", targetLevel: "intermediate", prerequisites: ["Product Strategy"] },
      { skill: "Stakeholder Management", importance: "core", targetLevel: "intermediate" },
      { skill: "Analytics", importance: "important", targetLevel: "intermediate" },
      { skill: "Agile & Scrum", importance: "important", targetLevel: "intermediate" },
      { skill: "Market Research", importance: "important", targetLevel: "intermediate" },
      { skill: "A/B Testing", importance: "important", targetLevel: "intermediate", prerequisites: ["Analytics"] },
      { skill: "Business Modeling", importance: "optional", targetLevel: "intermediate" },
      { skill: "SQL", importance: "optional", targetLevel: "beginner" },
      { skill: "Figma", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Google Project Management Professional Certificate", issuer: "Google / Coursera", url: "https://www.coursera.org/professional-certificates/google-project-management", difficulty: "beginner" },
      { name: "Professional Scrum Master I (PSM I)", issuer: "Scrum.org", url: "https://www.scrum.org/assessments/professional-scrum-certifications", difficulty: "intermediate" },
    ],
    projects: [
      { title: "Full PRD + Roadmap", description: "Write a complete PRD (problem, users, scope, metrics, risks) plus a now/next/later roadmap.", technologies: ["Product Strategy", "Roadmap Planning"], difficulty: "intermediate" },
      { title: "Discovery Sprint", description: "Interview 5 users, synthesize insights, and pitch a validated problem statement.", technologies: ["User Research", "Market Research"], difficulty: "beginner" },
      { title: "Metrics Revamp Proposal", description: "Define north-star + guardrail metrics for a real app and design its funnel instrumentation.", technologies: ["Analytics", "A/B Testing"], difficulty: "intermediate" },
    ],
  },
  {
    id: "ux-designer",
    title: "UX Designer",
    aliases: ["ux/ui designer", "product designer", "ui designer", "user experience designer"],
    summary:
      "Designs usable, accessible products grounded in research, from flows to polished interfaces.",
    codingInterviewFocus: false,
    skills: [
      { skill: "User Research", importance: "core", targetLevel: "advanced" },
      { skill: "Wireframing & Prototyping", importance: "core", targetLevel: "advanced" },
      { skill: "Figma", importance: "core", targetLevel: "advanced" },
      { skill: "Interaction Design", importance: "core", targetLevel: "intermediate" },
      { skill: "Usability Testing", importance: "core", targetLevel: "intermediate", prerequisites: ["User Research"] },
      { skill: "Visual Design", importance: "important", targetLevel: "intermediate" },
      { skill: "Design Systems", importance: "important", targetLevel: "intermediate", prerequisites: ["Figma"] },
      { skill: "Accessibility", importance: "important", targetLevel: "intermediate" },
      { skill: "Information Architecture", importance: "optional", targetLevel: "intermediate" },
      { skill: "Motion Design", importance: "optional", targetLevel: "beginner" },
      { skill: "HTML & CSS", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "Google UX Design Professional Certificate", issuer: "Google / Coursera", url: "https://www.coursera.org/professional-certificates/google-ux-design", difficulty: "beginner" },
      { name: "UX Certification (UXC)", issuer: "Nielsen Norman Group", url: "https://www.nngroup.com/articles/ux-certification/", difficulty: "advanced" },
    ],
    projects: [
      { title: "End-to-End Case Study", description: "Research → wireframes → prototype → usability tests → iterations, documented as a portfolio case study.", technologies: ["User Research", "Wireframing & Prototyping", "Usability Testing"], difficulty: "intermediate" },
      { title: "Mini Design System", description: "Tokens + 10 core components with variants and usage documentation in Figma.", technologies: ["Figma", "Design Systems"], difficulty: "intermediate" },
      { title: "Accessibility Redesign", description: "Audit a public site against WCAG AA and redesign the worst three flows.", technologies: ["Accessibility", "Visual Design"], difficulty: "beginner" },
    ],
  },
  {
    id: "security-engineer",
    title: "Security Engineer",
    aliases: ["cybersecurity engineer", "infosec engineer", "application security engineer", "soc analyst"],
    summary:
      "Protects systems through secure design, testing, detection, and disciplined response.",
    codingInterviewFocus: true,
    skills: [
      { skill: "Security Fundamentals", importance: "core", targetLevel: "advanced" },
      { skill: "Network Security", importance: "core", targetLevel: "advanced", prerequisites: ["Networking", "Security Fundamentals"] },
      { skill: "Web Application Security", importance: "core", targetLevel: "advanced" },
      { skill: "Networking", importance: "core", targetLevel: "intermediate" },
      { skill: "Cryptography", importance: "core", targetLevel: "intermediate" },
      { skill: "Incident Response", importance: "core", targetLevel: "intermediate" },
      { skill: "Penetration Testing", importance: "important", targetLevel: "intermediate", prerequisites: ["Web Application Security"] },
      { skill: "SIEM", importance: "important", targetLevel: "intermediate" },
      { skill: "Cloud Security", importance: "important", targetLevel: "intermediate", prerequisites: ["Security Fundamentals"] },
      { skill: "Linux", importance: "important", targetLevel: "intermediate" },
      { skill: "Python", importance: "important", targetLevel: "intermediate" },
      { skill: "Compliance & Governance", importance: "optional", targetLevel: "intermediate" },
      { skill: "AWS", importance: "optional", targetLevel: "beginner" },
    ],
    certifications: [
      { name: "CompTIA Security+", issuer: "CompTIA", url: "https://www.comptia.org/certifications/security", difficulty: "beginner" },
      { name: "AWS Certified Security - Specialty", issuer: "Amazon Web Services", url: "https://aws.amazon.com/certification/certified-security-specialty/", difficulty: "advanced" },
      { name: "OSCP (Offensive Security Certified Professional)", issuer: "OffSec", url: "https://www.offsec.com/courses/pen-200/", difficulty: "advanced" },
    ],
    projects: [
      { title: "Vulnerability Assessment Report", description: "Assess a deliberately vulnerable app end-to-end: findings, severity, repro steps, fixes.", technologies: ["Web Application Security", "Penetration Testing"], difficulty: "intermediate" },
      { title: "Home SOC Lab", description: "Centralize logs from VMs in a SIEM and write detections mapped to MITRE ATT&CK techniques.", technologies: ["SIEM", "Network Security"], difficulty: "advanced" },
      { title: "Secure Code Review Checklist", description: "Build a language-specific review checklist and catch 5 real issues in open-source code.", technologies: ["Authentication & Security", "Compliance & Governance"], difficulty: "beginner" },
    ],
  },
]

const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim()

export function findRoleProfile(input: string): RoleProfile | null {
  const key = normalize(input)
  if (!key) return null
  return (
    ROLE_PROFILES.find((r) => normalize(r.title) === key) ??
    ROLE_PROFILES.find((r) => r.aliases.some((a) => normalize(a) === key)) ??
    ROLE_PROFILES.find((r) => normalize(r.title).replace(/\s+/g, "") === key.replace(/\s+/g, "")) ??
    null
  )
}
