import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import ThemeProvider from "@/components/layout/theme-provider";
import SessionProvider from "@/components/shared/session-provider";
import ResuMateChat from "@/components/resumate/resumate-chat";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ResumeAI - AI-Powered Resume Analysis",
    template: "%s | ResumeAI",
  },
  description:
    "Get instant, intelligent feedback on your resume. AI-powered analysis for ATS scoring, job matching, and interview preparation.",
  keywords: [
    "resume",
    "ATS",
    "AI",
    "career",
    "job search",
    "resume builder",
    "interview preparation",
  ],
  authors: [{ name: "ResumeAI" }],
  openGraph: {
    title: "ResumeAI - AI-Powered Resume Analysis",
    description:
      "Beat ATS bots and land your dream job with AI-powered resume analysis.",
    type: "website",
    siteName: "ResumeAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "ResumeAI - AI-Powered Resume Analysis",
    description:
      "Beat ATS bots and land your dream job with AI-powered resume analysis.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>
          <SessionProvider>
              {children}
          </SessionProvider>
          <ResuMateChat />
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              className: "font-sans",
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
