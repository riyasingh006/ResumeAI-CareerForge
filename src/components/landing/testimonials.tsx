"use client"

import { motion } from "framer-motion"
import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Software Engineer",
    company: "Google",
    initials: "SC",
    avatarGradient: "from-violet-500 to-purple-600",
    rating: 5,
    quote:
      "ResumeAI helped me identify critical gaps in my resume that I never noticed. The AI suggestions were incredibly relevant. I landed interviews at 3 FAANG companies within a week.",
  },
  {
    name: "James Wilson",
    role: "Product Manager",
    company: "Meta",
    initials: "JW",
    avatarGradient: "from-blue-500 to-cyan-600",
    rating: 5,
    quote:
      "The ATS scoring feature is incredibly accurate. I went from getting zero callbacks to a 70% interview rate after optimizing my resume. Worth every penny of the Pro plan.",
  },
  {
    name: "Priya Sharma",
    role: "Data Scientist",
    company: "Amazon",
    initials: "PS",
    avatarGradient: "from-amber-500 to-orange-600",
    rating: 5,
    quote:
      "I landed 3 interview calls within a week of using ResumeAI. The skill gap analysis showed me exactly what I was missing and the learning roadmap was spot-on.",
  },
  {
    name: "Michael Brown",
    role: "Frontend Developer",
    company: "Netflix",
    initials: "MB",
    avatarGradient: "from-emerald-500 to-teal-600",
    rating: 5,
    quote:
      "The AI suggestions were spot-on for every section of my resume. It even caught formatting issues that were making my resume unreadable to ATS systems.",
  },
  {
    name: "Emily Rodriguez",
    role: "UX Designer",
    company: "Apple",
    initials: "ER",
    avatarGradient: "from-rose-500 to-pink-600",
    rating: 5,
    quote:
      "Best resume tool I've ever used. The cover letter generator alone saved me hours of work. Each letter feels personal and tailored to the specific role.",
  },
  {
    name: "David Kim",
    role: "ML Engineer",
    company: "OpenAI",
    initials: "DK",
    avatarGradient: "from-indigo-500 to-blue-600",
    rating: 5,
    quote:
      "The skill gap analyzer pointed exactly to the certifications and projects I needed for my target role. Got my dream job within 3 months of following the roadmap.",
  },
]

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < rating
              ? "fill-amber-400 text-amber-400"
              : "fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700"
          }`}
        />
      ))}
    </div>
  )
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
} as const

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 120, damping: 20 },
  },
} as const

export default function Testimonials() {

  return (
    <section id="testimonials" className="relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-gray-50/50 via-white to-gray-50/50 dark:from-gray-950 dark:via-gray-900/50 dark:to-gray-950" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-[1200px] text-center"
        >
          <span className="inline-block rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
            Testimonials
          </span>
          <h2 className="mt-5 text-center text-[56px] font-bold leading-[1.1] tracking-tight text-gray-900 dark:text-white">
            Loved by{" "}
            <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-blue-400">
              thousands
            </span>{" "}
            of job seekers
          </h2>
          <p className="mx-auto mt-[18px] max-w-[900px] text-center text-[20px] font-normal leading-[1.6] text-gray-500 dark:text-gray-400">
            Join thousands of professionals who transformed their careers with ResumeAI.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {testimonials.map((testimonial) => (
            <motion.div
              key={testimonial.name}
              variants={cardVariants}
              className="group rounded-2xl border border-gray-200/80 bg-white p-6 transition-all duration-300 hover:shadow-xl hover:shadow-gray-200/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
            >
              <div className="mb-3.5">
                <StarRating rating={testimonial.rating} />
              </div>

              <p className="mb-5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                &ldquo;{testimonial.quote}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${testimonial.avatarGradient} text-xs font-bold text-white`}
                >
                  {testimonial.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {testimonial.role} at {testimonial.company}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
