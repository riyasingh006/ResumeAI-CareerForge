"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Plus, Minus } from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    question: "How does AI resume analysis work?",
    answer:
      "Our AI engine uses advanced natural language processing models trained on millions of successful resumes and job descriptions. It analyzes your resume's content, formatting, keyword density, ATS compatibility, and overall impact.",
  },
  {
    question: "What file formats are supported?",
    answer:
      "We support PDF (.pdf), Microsoft Word (.docx), and plain text (.txt) formats. PDF is recommended for the best analysis as it preserves formatting.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Absolutely. All resumes are encrypted both in transit (TLS 1.3) and at rest (AES-256). We are SOC 2 Type II compliant and GDPR compliant. Your data is never shared with third parties.",
  },
  {
    question: "What is an ATS score?",
    answer:
      "An ATS score measures how well your resume will perform when submitted to automated screening systems used by employers. Our engine has been validated against all major ATS platforms at 95%+ accuracy.",
  },
  {
    question: "Is the free plan really free?",
    answer:
      "Yes! Our free plan gives you 1 resume analysis per month, basic ATS scoring, and limited access to our AI-powered suggestions. No credit card required to sign up.",
  },
  {
    question: "How does interview prep work?",
    answer:
      "Our interview prep feature uses AI to generate personalized interview questions based on your resume, target role, and industry. It provides suggested answers, evaluates your responses, and gives feedback.",
  },
  {
    question: "Can I match with job descriptions?",
    answer:
      "Yes! Our Smart Job Matching feature lets you paste a job description and we'll analyze how well your resume matches that specific role. We identify missing keywords and suggest improvements.",
  },
  {
    question: "What AI models power this?",
    answer:
      "ResumeAI is powered by a combination of state-of-the-art large language models including GPT-4 and our own fine-tuned models specifically trained on resume analysis and career coaching data.",
  },
  {
    question: "How do I cancel my subscription?",
    answer:
      "You can cancel your subscription at any time from your account settings with no cancellation fees. Your features will remain active until the end of your current billing period.",
  },
  {
    question: "Can I export my resume?",
    answer:
      "Yes, you can export your optimized resume in PDF format directly from the dashboard. Pro users also get access to additional export formats and premium templates.",
  },
]

export default function FAQ() {
  const [openValue, setOpenValue] = useState<string>("")

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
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
            Frequently Asked{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-400">
              Questions
            </span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-gray-600 dark:text-gray-400">
            Everything you need to know about ResumeAI.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="mt-12"
        >
          <Accordion
            type="single"
            collapsible
            value={openValue}
            onValueChange={setOpenValue}
            className="space-y-3"
          >
            {faqs.map((faq, index) => {
              const isOpen = openValue === `faq-${index}`
              return (
                <AccordionItem
                  key={index}
                  value={`faq-${index}`}
                  className="overflow-hidden rounded-xl border border-gray-200/80 bg-white/80 px-5 backdrop-blur-sm transition-colors hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                >
                  <AccordionTrigger className="py-4 text-left text-sm font-semibold text-gray-900 hover:no-underline dark:text-white [&[data-state=open]>svg]:text-violet-500 [&_svg:last-child]:hidden">
                    <span className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-50 dark:border-white/20 dark:bg-white/10">
                        {isOpen ? (
                          <Minus className="h-3.5 w-3.5 text-violet-500" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400" />
                        )}
                      </span>
                      {faq.question}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pl-9 pb-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              )
            })}
          </Accordion>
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
