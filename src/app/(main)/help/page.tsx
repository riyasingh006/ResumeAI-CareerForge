"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  HelpCircle,
  Mail,
  Bug,
  Lightbulb,
  BookOpen,
  Users,
  ChevronDown,
  Send,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const faqItems = [
  {
    question: "How does the ATS score analysis work?",
    answer: "Our AI-powered engine analyzes your resume against industry-standard ATS criteria including keyword optimization, formatting compliance, section completeness, and scoring algorithms used by top recruiters.",
  },
  {
    question: "Can I use the platform for free?",
    answer: "Yes! Our free tier includes basic ATS scoring, limited resume uploads (3 per month), and access to community resources. Pro plans unlock unlimited uploads, advanced AI analysis, and priority support.",
  },
  {
    question: "How accurate is the AI resume analysis?",
    answer: "Our AI model is trained on millions of successful resumes and job descriptions. It achieves 94% accuracy in ATS compatibility scoring and has helped over 500,000 users improve their interview callback rates.",
  },
  {
    question: "What file formats are supported?",
    answer: "We currently support PDF (.pdf) and Word (.docx) formats. PDF is recommended as it preserves formatting across different systems. We automatically parse and extract content from your uploaded files.",
  },
  {
    question: "How do I improve my ATS score?",
    answer: "Our analysis provides specific, actionable recommendations including: adding missing keywords from job descriptions, quantifying achievements with metrics, using proper section headings, and optimizing formatting.",
  },
  {
    question: "Is my data secure and private?",
    answer: "Absolutely. We use enterprise-grade encryption (AES-256) for all data at rest and in transit. Your resumes are processed in isolated environments and deleted after analysis unless you save them to your account.",
  },
  {
    question: "Can I analyze resumes for specific job postings?",
    answer: "Yes! Our Job Match feature lets you paste a job description and get a detailed compatibility analysis. It identifies missing keywords, skill gaps, and provides tailored suggestions.",
  },
  {
    question: "How does the cover letter generator work?",
    answer: "Our AI cover letter generator analyzes your resume, the target job description, and company culture to create personalized, professional cover letters. You can choose from multiple templates and customize tone.",
  },
]

const pastTickets = [
  { id: "TK-1042", subject: "PDF upload fails silently", status: "Open", date: "2025-01-15", category: "Bug" },
  { id: "TK-1038", subject: "Add dark mode to resume builder", status: "In Progress", date: "2025-01-12", category: "Feature" },
  { id: "TK-1035", subject: "ATS score not updating after edit", status: "Resolved", date: "2025-01-10", category: "Bug" },
  { id: "TK-1031", subject: "Export resume as LaTeX", status: "Resolved", date: "2025-01-08", category: "Feature" },
]

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const } },
}

export default function HelpPage() {
  const [search, setSearch] = useState("")
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [contactForm, setContactForm] = useState({ name: "", email: "", category: "General", message: "" })
  const [formSubmitted, setFormSubmitted] = useState(false)

  const helpCategories = [
    { icon: HelpCircle, label: "FAQ", description: "Frequently asked questions", color: "from-violet-500 to-purple-500" },
    { icon: Mail, label: "Contact Us", description: "Get in touch with our team", color: "from-blue-500 to-cyan-400" },
    { icon: Bug, label: "Bug Report", description: "Report an issue", color: "from-red-500 to-orange-400" },
    { icon: Lightbulb, label: "Feature Request", description: "Suggest a new feature", color: "from-amber-500 to-yellow-400" },
    { icon: BookOpen, label: "Documentation", description: "Read the docs", color: "from-emerald-500 to-teal-400" },
    { icon: Users, label: "Community", description: "Join our community", color: "from-pink-500 to-rose-400" },
  ]

  const filteredFaq = faqItems.filter(
    (item) =>
      !search ||
      item.question.toLowerCase().includes(search.toLowerCase()) ||
      item.answer.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormSubmitted(true)
    setTimeout(() => {
      setFormSubmitted(false)
      setContactForm({ name: "", email: "", category: "General", message: "" })
    }, 3000)
  }

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {"Help & Support"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {"Find answers, get help, or contact our team"}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mx-auto mb-8 max-w-2xl"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={"Search help articles..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-white/20 bg-white/10 py-3.5 pl-11 pr-4 text-sm backdrop-blur-md placeholder:text-muted-foreground focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-white/5"
            />
          </div>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
        >
          {helpCategories.map((cat) => (
            <motion.div
              key={cat.label}
              variants={fadeUp}
              className="group relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:bg-white/15 dark:border-white/10 dark:bg-white/5"
            >
              <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cat.color} shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                <cat.icon className="h-5 w-5 text-white" />
              </div>
              <p className="text-sm font-semibold">{cat.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{cat.description}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
          >
            <div className="border-b border-white/10 px-6 py-4">
              <h2 className="text-lg font-semibold">{"Frequently Asked Questions"}</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {"Quick answers to common questions"}
              </p>
            </div>
            <div className="divide-y divide-white/5">
              {filteredFaq.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-white/5"
                  >
                    <span className="pr-4 text-sm font-medium">{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                        openFaq === i ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-4 text-sm leading-relaxed text-muted-foreground">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
            >
              <div className="border-b border-white/10 px-6 py-4">
                <h2 className="text-lg font-semibold">{"Contact Us"}</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {"Send us a message and we'll get back to you"}
                </p>
              </div>
              <div className="p-6">
                {formSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center py-8"
                  >
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15">
                      <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                    </div>
                    <h3 className="mb-1 text-lg font-semibold">{"Message Sent!"}</h3>
                    <p className="text-sm text-muted-foreground">
                      {"We'll get back to you within 24 hours."}
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="help-name">{"Name"}</Label>
                        <Input
                          id="help-name"
                          placeholder={"Your name"}
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="help-email">{"Email"}</Label>
                        <Input
                          id="help-email"
                          type="email"
                          placeholder={"you@example.com"}
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="help-category">{"Category"}</Label>
                      <select
                        id="help-category"
                        value={contactForm.category}
                        onChange={(e) => setContactForm({ ...contactForm, category: e.target.value })}
                        className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm backdrop-blur-md focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-white/5"
                      >
                        <option value="General">{"General Inquiry"}</option>
                        <option value="Bug">{"Bug Report"}</option>
                        <option value="Feature">{"Feature Request"}</option>
                        <option value="Billing">{"Billing"}</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="help-message">{"Message"}</Label>
                      <textarea
                        id="help-message"
                        placeholder={"Describe your issue or question in detail..."}
                        rows={5}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="w-full resize-none rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm backdrop-blur-md placeholder:text-muted-foreground focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-white/5"
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
                    >
                      <Send className="mr-2 h-4 w-4" />
                      {"Send Message"}
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
            >
              <div className="border-b border-white/10 px-6 py-4">
                <h2 className="text-lg font-semibold">{"Your Tickets"}</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {"Track your support requests"}
                </p>
              </div>
              <div className="divide-y divide-white/5">
                {pastTickets.map((ticket) => {
                  const statusConfig: Record<string, { color: string; icon: React.ElementType }> = {
                    Open: { color: "bg-blue-500/15 text-blue-400 border-blue-500/20", icon: AlertCircle },
                    "In Progress": { color: "bg-amber-500/15 text-amber-400 border-amber-500/20", icon: Clock },
                    Resolved: { color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20", icon: CheckCircle2 },
                  }
                  const status = statusConfig[ticket.status]
                  const StatusIcon = status.icon
                  return (
                    <div key={ticket.id} className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-white/5">
                      <FileText className="h-5 w-5 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-muted-foreground">{ticket.id}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{ticket.date}</span>
                        </div>
                        <p className="mt-0.5 truncate text-sm font-medium">{ticket.subject}</p>
                      </div>
                      <span className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${status.color}`}>
                        <StatusIcon className="h-3 w-3" />
                        {ticket.status}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="border-t border-white/10 p-6">
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400">
                    <Mail className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{"Email Support"}</p>
                    <p className="text-xs text-muted-foreground">support@resumeai.com</p>
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs">
                    {"Copy"}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
