# ResumeAI - AI-Powered Resume Analyzer & ATS Score Platform

A production-ready, enterprise-level web application that uses AI to analyze resumes, calculate ATS scores, match job descriptions, and help job seekers optimize their resumes for applicant tracking systems.

## Features

### Core Features
- **AI Resume Analysis** - Upload PDF/DOC/DOCX resumes for instant AI-powered analysis
- **ATS Score Engine** - 14-category scoring (format, skills, experience, education, keywords, etc.)
- **Job Description Matching** - Compare resumes against job descriptions with match percentage
- **Interactive Charts** - Radar, pie, bar, line, heatmap, doughnut, and timeline visualizations

### AI-Powered Tools
- **Resume Builder** - Multi-step form with 3 professional templates and live preview
- **Cover Letter Generator** - 5 types (Professional, Internship, SDE, AI Engineer, Data Scientist)
- **Interview Preparation** - Technical, HR, behavioral, coding questions with mock interview
- **Skill Gap Analyzer** - Learning roadmaps, courses, certifications, and resources

### Platform Features
- **Premium Dashboard** - Glassmorphism UI with stats, activity timeline, and AI recommendations
- **Recruiter Dashboard** - Search, filter, shortlist, and schedule interviews
- **Admin Panel** - User management, analytics, and platform statistics
- **Settings** - Theme, language, notifications, API keys, and privacy controls

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| UI Components | Radix UI, shadcn/ui pattern, Framer Motion |
| Charts | Recharts |
| State | Zustand with persist middleware |
| Forms | React Hook Form + Zod validation |
| Database | PostgreSQL + Prisma ORM |
| Auth | Clerk (Google, GitHub, Email) |
| AI | OpenAI GPT (with demo mode fallback) |
| File Upload | UploadThing |
| Deployment | Vercel / Docker |

## Getting Started

### Prerequisites
- Node.js 18+ (recommended: 22)
- PostgreSQL database
- Clerk account (for auth)
- OpenAI API key (optional - demo mode available)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd resume-analyzer

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials

# Set up database
npx prisma generate
npx prisma db push

# Run development server
npm run dev
```

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/resume_analyzer"

# Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/login"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/register"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/dashboard"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/dashboard"

# OpenAI (optional - works in demo mode without)
OPENAI_API_KEY="sk-..."

# UploadThing
UPLOADTHING_SECRET="sk_live_..."
UPLOADTHING_APP_ID="..."

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Project Structure

```
resume-analyzer/
├── prisma/
│   └── schema.prisma              # Database schema
├── src/
│   ├── app/
│   │   ├── (auth)/                # Auth pages (login, register, forgot-password)
│   │   ├── (main)/                # Main app pages
│   │   │   ├── dashboard/         # Dashboard with stats and analytics
│   │   │   ├── upload/            # Resume upload with drag & drop
│   │   │   ├── analysis/          # Analysis results with charts
│   │   │   ├── builder/           # AI Resume Builder
│   │   │   ├── cover-letter/      # Cover Letter Generator
│   │   │   ├── interview/         # Interview Preparation
│   │   │   ├── skill-gap/         # Skill Gap Analyzer
│   │   │   ├── recruiter/         # Recruiter Dashboard
│   │   │   ├── admin/             # Admin Panel
│   │   │   └── settings/          # User Settings
│   │   ├── api/                   # API Route Handlers
│   │   │   ├── analyze/           # Resume analysis endpoint
│   │   │   ├── upload/            # File upload endpoint
│   │   │   ├── match/             # Job matching endpoint
│   │   │   ├── ai/                # General AI endpoint
│   │   │   ├── cover-letter/      # Cover letter generation
│   │   │   ├── interview/         # Interview question generation
│   │   │   ├── builder/           # Resume builder endpoint
│   │   │   └── webhooks/          # Clerk webhooks
│   │   ├── layout.tsx             # Root layout with ThemeProvider
│   │   ├── page.tsx               # Landing page
│   │   └── globals.css            # Global styles and theme
│   ├── components/
│   │   ├── ui/                    # 20+ shadcn-style UI components
│   │   ├── layout/                # Navbar, Sidebar, ThemeProvider
│   │   ├── landing/               # Hero, Features, Testimonials, Pricing, FAQ, Footer
│   │   ├── dashboard/             # Stats cards, Recent analyses, Quick actions
│   │   ├── resume/                # Dropzone, File preview
│   │   ├── analysis/              # Circular score, Category scores, AI panel
│   │   ├── charts/                # Radar, Pie, Bar, Line, Heatmap, Doughnut, Timeline
│   │   ├── builder/               # Form steps, Preview panel, Template selector
│   │   ├── cover-letter/          # Form, Preview
│   │   ├── interview/             # Question cards, Mock interview, Score
│   │   ├── skill-gap/             # Skill input, Roadmap, Resources, Learning path
│   │   ├── recruiter/             # Candidate cards, Filter sidebar
│   │   ├── admin/                 # Stats overview, User management
│   │   └── settings/              # Settings form
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── client.ts          # OpenAI client with demo mode
│   │   │   └── prompts.ts         # AI prompt templates
│   │   ├── parsers/
│   │   │   └── resume-parser.ts   # Resume text parser
│   │   ├── scoring/
│   │   │   ├── ats-engine.ts      # ATS scoring engine
│   │   │   └── keywords.ts        # Keyword analysis
│   │   ├── constants.ts           # App constants
│   │   └── utils.ts               # Utility functions
│   ├── store/
│   │   └── index.ts               # Zustand global state
│   ├── types/
│   │   └── index.ts               # TypeScript type definitions
│   └── hooks/
│       ├── use-media-query.ts     # Responsive hook
│       └── use-debounce.ts        # Debounce hook
├── .env.example                   # Environment variables template
├── next.config.ts                 # Next.js configuration
├── package.json
├── tsconfig.json
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Analyze resume and return ATS score |
| POST | `/api/upload` | Upload and parse resume file |
| POST | `/api/match` | Match resume against job description |
| POST | `/api/ai` | General AI operations |
| POST | `/api/cover-letter` | Generate cover letter |
| POST | `/api/interview` | Generate interview questions |
| GET/POST | `/api/builder` | Resume builder operations |
| POST | `/api/webhooks/clerk` | Clerk auth webhooks |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with hero, features, testimonials, pricing, FAQ |
| `/login` | Login with email/password, Google, GitHub |
| `/register` | User registration |
| `/forgot-password` | Password recovery |
| `/dashboard` | Premium dashboard with stats and analytics |
| `/upload` | Drag & drop resume upload |
| `/analysis` | ATS score and AI analysis results |
| `/builder` | Multi-step resume builder with templates |
| `/cover-letter` | AI cover letter generator |
| `/interview` | Interview question preparation |
| `/skill-gap` | Skill gap analysis and learning paths |
| `/recruiter` | Recruiter candidate search dashboard |
| `/admin` | Admin panel with user management |
| `/settings` | User settings and preferences |

## Demo Mode

The application works fully in **demo mode** without an OpenAI API key. All AI features return realistic mock data, making it perfect for development and demonstrations.

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Docker
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## License

MIT
