"use client"

import type { UseFormReturn } from "react-hook-form"
import { User, Link2, GitFork, Globe, MapPin } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { PersonalInfo } from "@/types"

interface PersonalInfoFormProps {
  form: UseFormReturn<{
    name: string
    email: string
    phone: string
    linkedin: string
    github: string
    portfolio: string
    location: string
    summary: string
  }>
  onChange: (info: PersonalInfo) => void
}

const SUMMARY_MAX = 1000

export function PersonalInfoForm({ form, onChange }: PersonalInfoFormProps) {
  const {
    register,
    watch,
    formState: { errors },
  } = form

  const values = watch()

  const updateField = (field: keyof PersonalInfo, value: string) => {
    onChange({ ...values, [field]: value })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Personal Information</h2>
        <p className="text-muted-foreground mt-1">
          Tell us about yourself. This information will appear at the top of your resume.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">
            Full Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            placeholder="John Doe"
            icon={<User className="h-4 w-4" />}
            error={!!errors.name}
            {...register("name", {
              required: "Name is required",
              minLength: { value: 2, message: "Name must be at least 2 characters" },
              onChange: (e) => updateField("name", e.target.value),
            })}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">
            Email <span className="text-destructive">*</span>
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="john@example.com"
            error={!!errors.email}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Invalid email address",
              },
              onChange: (e) => updateField("email", e.target.value),
            })}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">
            Phone <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phone"
            placeholder="+1 (555) 123-4567"
            error={!!errors.phone}
            {...register("phone", {
              required: "Phone number is required",
              minLength: { value: 10, message: "Phone must be at least 10 characters" },
              onChange: (e) => updateField("phone", e.target.value),
            })}
          />
          {errors.phone && (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">
            Location <span className="text-destructive">*</span>
          </Label>
          <Input
            id="location"
            placeholder="San Francisco, CA"
            icon={<MapPin className="h-4 w-4" />}
            error={!!errors.location}
            {...register("location", {
              required: "Location is required",
              onChange: (e) => updateField("location", e.target.value),
            })}
          />
          {errors.location && (
            <p className="text-xs text-destructive">{errors.location.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="linkedin">LinkedIn</Label>
          <Input
            id="linkedin"
            placeholder="https://linkedin.com/in/johndoe"
            icon={<Link2 className="h-4 w-4" />}
            {...register("linkedin", {
              onChange: (e) => updateField("linkedin", e.target.value),
            })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="github">GitHub</Label>
          <Input
            id="github"
            placeholder="https://github.com/johndoe"
            icon={<GitFork className="h-4 w-4" />}
            {...register("github", {
              onChange: (e) => updateField("github", e.target.value),
            })}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="portfolio">Portfolio / Website</Label>
          <Input
            id="portfolio"
            placeholder="https://johndoe.dev"
            icon={<Globe className="h-4 w-4" />}
            {...register("portfolio", {
              onChange: (e) => updateField("portfolio", e.target.value),
            })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">
          Professional Summary <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <Textarea
            id="summary"
            placeholder="Passionate software engineer with 5+ years of experience building scalable web applications. Proficient in React, TypeScript, and Node.js. Led teams to deliver high-impact features serving millions of users..."
            rows={5}
            error={!!errors.summary}
            {...register("summary", {
              required: "Summary is required",
              minLength: {
                value: 50,
                message: "Summary must be at least 50 characters",
              },
              maxLength: {
                value: SUMMARY_MAX,
                message: `Summary must be under ${SUMMARY_MAX} characters`,
              },
              onChange: (e) => updateField("summary", e.target.value),
            })}
          />
          <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
            <span
              className={
                (values.summary?.length || 0) > SUMMARY_MAX
                  ? "text-destructive font-medium"
                  : ""
              }
            >
              {values.summary?.length || 0}
            </span>
            <span>/{SUMMARY_MAX}</span>
          </div>
        </div>
        {errors.summary && (
          <p className="text-xs text-destructive">{errors.summary.message}</p>
        )}
      </div>
    </div>
  )
}
