"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Check, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

const plans = [
  {
    name: "Free",
    price: { monthly: 0, yearly: 0 },
    description: "Perfect for trying out ResumeAI",
    popular: false,
    features: [
      "1 resume analysis per month",
      "Basic ATS scoring",
      "Keyword suggestions",
      "Standard templates",
      "Email support",
    ],
    cta: "Get Started Free",
    href: "/upload",
  },
  {
    name: "Pro",
    price: { monthly: 19, yearly: 190 },
    description: "For serious job seekers who want an edge",
    popular: true,
    features: [
      "Unlimited resume analyses",
      "Advanced ATS scoring",
      "AI-powered suggestions",
      "Job matching & keyword optimization",
      "Cover letter generation",
      "Interview prep questions",
      "Skill gap analysis",
      "Priority support",
      "Custom templates",
    ],
    cta: "Start Pro Trial",
    href: "/upload",
  },
  {
    name: "Enterprise",
    price: { monthly: 49, yearly: 490 },
    description: "For teams and recruiting agencies",
    popular: false,
    features: [
      "Everything in Pro",
      "Team collaboration (up to 25 seats)",
      "Bulk resume analysis",
      "API access",
      "Custom branding",
      "Dedicated account manager",
      "Advanced analytics dashboard",
      "SSO & SAML authentication",
      "SLA guarantee",
    ],
    cta: "Contact Sales",
    href: "/contact",
  },
]

export default function Pricing() {
  const [annual, setAnnual] = useState(false)

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-violet-50/20 to-white dark:from-gray-950 dark:via-indigo-950/10 dark:to-gray-950" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-block rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
            Pricing
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-5xl">
            Simple,{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-400">
              transparent
            </span>{" "}
            pricing
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-gray-600 dark:text-gray-400">
            Choose the plan that fits your needs. Upgrade or downgrade anytime.
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <span
              className={cn(
                "text-sm font-medium",
                !annual
                  ? "text-gray-900 dark:text-white"
                  : "text-gray-500 dark:text-gray-400"
              )}
            >
              Monthly
            </span>
            <button
              onClick={() => setAnnual(!annual)}
              className={cn(
                "relative h-7 w-12 rounded-full transition-colors",
                annual ? "bg-violet-600" : "bg-gray-300 dark:bg-gray-700"
              )}
            >
              <motion.div
                animate={{ x: annual ? 22 : 2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm"
              />
            </button>
            <span
              className={cn(
                "text-sm font-medium",
                annual
                  ? "text-gray-900 dark:text-white"
                  : "text-gray-500 dark:text-gray-400"
              )}
            >
              Yearly
              <span className="ml-1.5 inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                Save 20%
              </span>
            </span>
          </div>
        </motion.div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                delay: index * 0.1,
                type: "spring",
                stiffness: 120,
                damping: 20,
              }}
              className={cn(
                "relative flex flex-col rounded-2xl border p-8 transition-all duration-300 hover:shadow-2xl",
                plan.popular
                  ? "border-violet-300 bg-white shadow-xl shadow-violet-500/10 dark:border-violet-500/30 dark:bg-white/[0.03] dark:shadow-violet-500/10"
                  : "border-gray-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.03]"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <div className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/25">
                    <Zap className="h-3 w-3" />
                    Most Popular
                  </div>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {plan.description}
                </p>
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
                    ${annual ? plan.price.yearly : plan.price.monthly}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    /{annual ? "year" : "month"}
                  </span>
                </div>
                {annual && plan.price.monthly > 0 && (
                  <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                    ${plan.price.monthly * 12 - plan.price.yearly} saved per year
                  </p>
                )}
              </div>

              <ul className="mb-8 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        plan.popular
                          ? "text-violet-600 dark:text-violet-400"
                          : "text-gray-400 dark:text-gray-500"
                      )}
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link href={plan.href}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    "w-full rounded-xl py-2.5 text-sm font-semibold transition-all",
                    plan.popular
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-xl hover:shadow-violet-500/30"
                      : "border border-gray-300 bg-white text-gray-700 hover:border-violet-300 hover:bg-violet-50 dark:border-white/20 dark:bg-transparent dark:text-gray-300 dark:hover:border-violet-500/50 dark:hover:bg-white/5"
                  )}
                >
                  {plan.cta}
                </motion.button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
