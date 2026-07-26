import Hero from "@/components/landing/hero"
import Features from "@/components/landing/features"
import Testimonials from "@/components/landing/testimonials"
import Pricing from "@/components/landing/pricing"
import FAQ from "@/components/landing/faq"
import Footer from "@/components/landing/footer"
import LandingGuard from "@/components/shared/landing-guard"
import LandingNavbar from "@/components/landing/landing-navbar"

export default function Home() {
  return (
    <LandingGuard>
      <div className="min-h-screen">
        <LandingNavbar />
        <Hero />
        <Features />
        <Testimonials />
        <Pricing />
        <FAQ />
        <Footer />
      </div>
    </LandingGuard>
  )
}
