"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { FileText, Send, Star, Mail, Phone, MapPin, Clock } from "lucide-react"
import { useState } from "react"

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  )
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
    </svg>
  )
}

const footerLinks = {
  Product: [
    { label: "Resume Analysis", href: "/upload" },
    { label: "ATS Score Checker", href: "/analysis" },
    { label: "Resume Builder", href: "/builder" },
    { label: "Cover Letter Generator", href: "/cover-letter" },
    { label: "Interview Preparation", href: "/interview" },
    { label: "Job Matching", href: "/upload" },
    { label: "Resume Templates", href: "/templates" },
    { label: "Career Dashboard", href: "/dashboard" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Blog", href: "/blog" },
    { label: "Careers", href: "/careers" },
    { label: "Success Stories", href: "/stories" },
    { label: "Partners", href: "/partners" },
    { label: "Affiliate Program", href: "/affiliate" },
    { label: "Contact", href: "/contact" },
  ],
  Resources: [
    { label: "Documentation", href: "/docs" },
    { label: "API Reference", href: "/api-docs" },
    { label: "Help Center", href: "/help" },
    { label: "Career Guides", href: "/guides" },
    { label: "Interview Tips", href: "/tips" },
    { label: "Resume Examples", href: "/examples" },
    { label: "Release Notes", href: "/changelog" },
    { label: "Community", href: "/community" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
    { label: "Refund Policy", href: "/refund" },
    { label: "Security", href: "/security" },
    { label: "GDPR", href: "/gdpr" },
    { label: "Accessibility", href: "/accessibility" },
    { label: "Status", href: "/status" },
  ],
}

const socialLinks = [
  { icon: GithubIcon, href: "https://github.com", label: "GitHub" },
  { icon: LinkedinIcon, href: "https://linkedin.com", label: "LinkedIn" },
  { icon: TwitterIcon, href: "https://twitter.com", label: "Twitter (X)" },
  { icon: DiscordIcon, href: "https://discord.com", label: "Discord" },
]

export default function Footer() {
  const [email, setEmail] = useState("")
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setSubscribed(true)
      setEmail("")
      setTimeout(() => setSubscribed(false), 3000)
    }
  }

  return (
    <footer id="about" className="relative border-t border-gray-200 bg-white dark:border-[#2A2145] dark:bg-[#0A0514]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-violet-500/0 via-violet-500 to-violet-500/0" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-violet-600/5 to-transparent pointer-events-none" />

      {/* Top CTA */}
      <div className="bg-white dark:bg-[#0A0514]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-5 border-b border-gray-200/80 py-14 text-center dark:border-[#2A2145]">
            <h3 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl dark:text-white">
              Need help{" "}
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-blue-400">
                choosing the right plan?
              </span>
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Our support team usually replies within a few hours.
            </p>
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:shadow-xl hover:shadow-violet-500/30"
              >
                Contact Support
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-xl border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 transition-all hover:border-violet-300 hover:bg-violet-50 dark:border-white/20 dark:bg-transparent dark:text-gray-300 dark:hover:border-violet-500/50 dark:hover:bg-white/5"
              >
                Book a Demo
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 shadow-md shadow-violet-500/20">
                <FileText className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
                Resume<span className="text-violet-600 dark:text-violet-400">AI</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-500 dark:text-gray-400">
              Build stronger resumes, improve ATS scores, and land more interviews with AI-powered career tools trusted by thousands of professionals.
            </p>

            <div className="mt-5 flex items-center gap-1.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-1 text-sm font-medium text-gray-900 dark:text-white">4.9/5 Rating</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Trusted by 25,000+ users worldwide
            </p>

            <div className="mt-7">
              <h4 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                Subscribe to our Newsletter
              </h4>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-gray-500"
                  required
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  className="shrink-0 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-500/25 transition-all hover:shadow-lg"
                >
                  Subscribe
                </motion.button>
              </form>
              {subscribed ? (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-xs text-emerald-600 dark:text-emerald-400"
                >
                  Thanks for subscribing!
                </motion.p>
              ) : (
                <p className="mt-2 text-xs text-gray-500">
                  No spam. Unsubscribe anytime.
                </p>
              )}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category} className="lg:col-span-2">
              <h4 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                {category}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group text-sm text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      <span className="relative inline-block">
                        {link.label}
                        <span className="absolute bottom-0 left-0 h-px w-0 bg-violet-400 transition-all duration-300 group-hover:w-full" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Bar */}
      <div className="mx-auto max-w-7xl px-6 pb-10 lg:px-8">
        <div className="flex flex-col items-stretch gap-0 rounded-xl border border-gray-200 px-6 py-[18px] sm:flex-row sm:items-center sm:justify-between sm:divide-x sm:divide-gray-200 dark:border-white/[0.08] dark:divide-white/[0.08]">
          <div className="group flex items-center gap-3 cursor-pointer rounded-lg px-4 py-2 sm:py-0 transition-all duration-300 ease-out hover:shadow-[0_0_18px_rgba(168,85,247,0.28)] hover:border-[rgba(168,85,247,0.45)] hover:-translate-y-0.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 transition-all duration-300 ease-out group-hover:bg-violet-200 group-hover:scale-[1.08] dark:bg-violet-500/10 dark:group-hover:bg-violet-500/20">
              <Mail className="h-[18px] w-[18px] text-violet-600 dark:text-[#A855F7]" />
            </div>
            <span className="whitespace-nowrap text-[15px] font-medium text-gray-700 transition-colors duration-300 ease-out group-hover:text-gray-900 dark:text-[#E5E7EB] dark:group-hover:text-white">support@resumeai.com</span>
          </div>
          <div className="group flex items-center gap-3 cursor-pointer rounded-lg px-4 py-2 sm:py-0 transition-all duration-300 ease-out hover:shadow-[0_0_18px_rgba(168,85,247,0.28)] hover:border-[rgba(168,85,247,0.45)] hover:-translate-y-0.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 transition-all duration-300 ease-out group-hover:bg-violet-200 group-hover:scale-[1.08] dark:bg-violet-500/10 dark:group-hover:bg-violet-500/20">
              <Phone className="h-[18px] w-[18px] text-violet-600 dark:text-[#A855F7]" />
            </div>
            <span className="whitespace-nowrap text-[15px] font-medium text-gray-700 transition-colors duration-300 ease-out group-hover:text-gray-900 dark:text-[#E5E7EB] dark:group-hover:text-white">+91 98765 43210</span>
          </div>
          <div className="group flex items-center gap-3 cursor-pointer rounded-lg px-4 py-2 sm:py-0 transition-all duration-300 ease-out hover:shadow-[0_0_18px_rgba(168,85,247,0.28)] hover:border-[rgba(168,85,247,0.45)] hover:-translate-y-0.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 transition-all duration-300 ease-out group-hover:bg-violet-200 group-hover:scale-[1.08] dark:bg-violet-500/10 dark:group-hover:bg-violet-500/20">
              <MapPin className="h-[18px] w-[18px] text-violet-600 dark:text-[#A855F7]" />
            </div>
            <span className="whitespace-nowrap text-[15px] font-medium text-gray-700 transition-colors duration-300 ease-out group-hover:text-gray-900 dark:text-[#E5E7EB] dark:group-hover:text-white">Haryana, India</span>
          </div>
          <div className="group flex items-center gap-3 cursor-pointer rounded-lg px-4 py-2 sm:py-0 transition-all duration-300 ease-out hover:shadow-[0_0_18px_rgba(168,85,247,0.28)] hover:border-[rgba(168,85,247,0.45)] hover:-translate-y-0.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 transition-all duration-300 ease-out group-hover:bg-violet-200 group-hover:scale-[1.08] dark:bg-violet-500/10 dark:group-hover:bg-violet-500/20">
              <Clock className="h-[18px] w-[18px] text-violet-600 dark:text-[#A855F7]" />
            </div>
            <span className="whitespace-nowrap text-[15px] font-medium text-gray-700 transition-colors duration-300 ease-out group-hover:text-gray-900 dark:text-[#E5E7EB] dark:group-hover:text-white">Mon – Fri | 9:00 AM – 6:00 PM (IST)</span>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-200 dark:border-[#2A2145]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row lg:px-8">
          <p className="text-sm text-gray-500">
            © 2026 ResumeAI. All rights reserved.
          </p>
          <p className="text-sm text-gray-500">
            Made with <span className="text-red-500">❤️</span> for job seekers worldwide.
          </p>
          <div className="flex items-center gap-2">
            {socialLinks.map((social) => (
              <motion.a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition-all duration-300 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-600 dark:border-white/10 dark:hover:border-violet-500/50 dark:hover:bg-white/5 dark:hover:text-violet-400"
                aria-label={social.label}
              >
                <social.icon className="h-4 w-4" />
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
