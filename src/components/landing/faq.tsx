"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

const faqData = [
  {
    q: "How does the ATS score work?",
    a: "ResumeAI scans your resume against Applicant Tracking System (ATS) standards, checking formatting, keywords, readability, and section structure. It then provides actionable suggestions to improve your ATS compatibility and increase your chances of getting shortlisted.",
  },
  {
    q: "Is my resume data secure?",
    a: "Yes. Your resume is encrypted during upload and processing. ResumeAI never shares your personal information or documents with third parties.",
  },
  {
    q: "Can I edit my resume after generating it?",
    a: "Absolutely. You can edit your resume anytime, regenerate sections, update your information, and download the latest version whenever needed.",
  },
  {
    q: "What file formats are supported?",
    a: "ResumeAI supports PDF and DOCX uploads. You can export your finished resume as a professional PDF.",
  },
  {
    q: "Can ResumeAI improve my ATS score?",
    a: "Yes. Our AI recommends stronger keywords, better formatting, improved section organization, and optimized content to maximize ATS compatibility.",
  },
  {
    q: "Can I generate cover letters?",
    a: "Yes. Pro users can instantly generate personalized cover letters tailored to specific job descriptions.",
  },
  {
    q: "Is there a free plan available?",
    a: "Yes. The Free plan includes up to 5 resume analyses every month along with basic ATS analysis and resume improvement suggestions.",
  },
  {
    q: "Can I cancel my subscription anytime?",
    a: "Yes. You can upgrade, downgrade, or cancel your subscription whenever you want without hidden charges.",
  },
  {
    q: "How accurate is the AI resume analysis?",
    a: "ResumeAI uses advanced AI models trained on modern hiring practices and ATS systems to deliver highly accurate resume evaluations and improvement suggestions.",
  },
  {
    q: "Do you support international resumes?",
    a: "Yes. ResumeAI works for resumes used in multiple countries and supports international formatting standards.",
  },
  {
    q: "Will my resume be stored permanently?",
    a: "No. You remain in control of your documents, and you can delete your resumes from your account whenever you choose.",
  },
  {
    q: "Can I download my resume unlimited times?",
    a: "Yes. Depending on your selected plan, you can download your optimized resume whenever you need without recreating it.",
  },
]

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section id="faqs" className="relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-gray-50/50 via-white to-gray-50/50 dark:from-gray-950 dark:via-gray-900/50 dark:to-gray-950" />

      <div className="mx-auto max-w-3xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <span className="inline-block rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
            FAQ
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-5xl">
            Frequently{" "}
            <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-blue-400">
              Asked Questions
            </span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-gray-600 dark:text-gray-400">
            Everything you need to know about ResumeAI, AI resume analysis, ATS optimization, pricing, and account management.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="mt-12 flex flex-col gap-[18px]"
        >
          {faqData.map((faq, index) => {
            const isOpen = openIndex === index
            return (
              <motion.div
                key={index}
                layout
                className={`overflow-hidden rounded-xl border transition-all duration-300 ${
                  isOpen
                    ? "border-violet-500/30 bg-white shadow-lg shadow-violet-500/5 dark:border-violet-500/20 dark:bg-white/[0.03] dark:shadow-violet-500/10"
                    : "border-gray-200/80 bg-white/80 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                }`}
                style={{ cursor: "pointer" }}
                onClick={() => toggle(index)}
              >
                <div className="flex items-center justify-between px-6 py-6">
                  <span className="text-[18px] font-bold text-gray-900 dark:text-white">
                    {faq.q}
                  </span>
                  <span className="ml-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-300">
                    <span className={`text-xl font-light transition-colors duration-300 ${isOpen ? "text-violet-500" : "text-gray-400 dark:text-gray-500"}`}>
                      {isOpen ? "\u2212" : "+"}
                    </span>
                  </span>
                </div>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-6 text-[16px] leading-relaxed text-gray-500 dark:text-gray-400">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Still have questions?{" "}
            <a
              href="mailto:support@resumeai.com"
              className="font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              Contact our support team
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  )
}
