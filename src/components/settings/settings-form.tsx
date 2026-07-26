"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Save,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Monitor,
  Trash2,
  AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useAppStore } from "@/store"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const settingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  language: z.string(),
  emailNotifications: z.boolean(),
  profileVisibility: z.enum(["public", "private"]),
  apiKeys: z.object({
    openai: z.string().optional(),
    gemini: z.string().optional(),
  }),
})

type SettingsFormValues = z.infer<typeof settingsSchema>

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "pt", label: "Portuguese" },
  { value: "zh", label: "Chinese" },
  { value: "ja", label: "Japanese" },
  { value: "ko", label: "Korean" },
  { value: "hi", label: "Hindi" },
  { value: "ar", label: "Arabic" },
]

const THEMES = [
  {
    value: "light" as const,
    label: "Light",
    icon: Sun,
    description: "Clean and bright interface",
    preview: "bg-white border-gray-200",
  },
  {
    value: "dark" as const,
    label: "Dark",
    icon: Moon,
    description: "Easy on the eyes",
    preview: "bg-gray-900 border-gray-700",
  },
  {
    value: "system" as const,
    label: "System",
    icon: Monitor,
    description: "Match your OS preference",
    preview: "bg-gradient-to-r from-white to-gray-900 border-gray-400",
  },
]

export default function SettingsForm() {
  const { settings, updateSettings, setTheme } = useAppStore()
  const [showOpenAI, setShowOpenAI] = useState(false)
  const [showGemini, setShowGemini] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      theme: settings.theme,
      language: settings.language,
      emailNotifications: settings.emailNotifications,
      profileVisibility: settings.profileVisibility,
      apiKeys: {
        openai: settings.apiKeys.openai || "",
        gemini: settings.apiKeys.gemini || "",
      },
    },
  })

  const { register, handleSubmit, watch, setValue, formState } = form
  const watchedValues = watch()

  const onSubmit = async (data: SettingsFormValues) => {
    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 800))
    updateSettings(data)
    setTheme(data.theme)
    setIsSaving(false)
    toast.success("Settings saved successfully!")
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Theme Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>
            Customize the look and feel of the application
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Label className="text-sm font-medium">Theme</Label>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map((theme) => {
              const Icon = theme.icon
              const isActive = watchedValues.theme === theme.value
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => setValue("theme", theme.value)}
                  className={cn(
                    "relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
                    isActive
                      ? "border-violet-500 bg-violet-500/5 shadow-md shadow-violet-500/10"
                      : "border-border hover:border-violet-300 hover:bg-muted/50"
                  )}
                >
                  {isActive && (
                    <Badge
                      variant="default"
                      className="absolute -top-2 right-2 text-[9px]"
                    >
                      Active
                    </Badge>
                  )}
                  <div className={cn("h-8 w-12 rounded-md border", theme.preview)} />
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{theme.label}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {theme.description}
                  </span>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Language */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Language & Region</CardTitle>
          <CardDescription>
            Set your preferred language and regional settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
            <Select
              value={watchedValues.language}
              onValueChange={(v) => setValue("language", v)}
            >
              <SelectTrigger className="w-full max-w-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notifications</CardTitle>
          <CardDescription>
            Manage your email and push notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Email Notifications</Label>
              <p className="text-xs text-muted-foreground">
                Receive email updates about your resume analyses
              </p>
            </div>
            <Switch
              checked={watchedValues.emailNotifications}
              onCheckedChange={(v) => setValue("emailNotifications", v)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Score Alerts</Label>
              <p className="text-xs text-muted-foreground">
                Get notified when your ATS score changes significantly
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Weekly Digest</Label>
              <p className="text-xs text-muted-foreground">
                Receive a weekly summary of your activity
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Privacy</CardTitle>
          <CardDescription>
            Control who can see your profile and resumes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Profile Visibility</Label>
            <p className="text-xs text-muted-foreground">
              Control who can see your profile in recruiter searches
            </p>
            <div className="flex gap-3 pt-1">
              {(["public", "private"] as const).map((visibility) => (
                <Button
                  key={visibility}
                  type="button"
                  variant={
                    watchedValues.profileVisibility === visibility
                      ? "default"
                      : "outline"
                  }
                  className="flex-1 capitalize"
                  onClick={() => setValue("profileVisibility", visibility)}
                >
                  {visibility}
                </Button>
              ))}
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Resume Sharing</Label>
              <p className="text-xs text-muted-foreground">
                Allow recruiters to view your resumes
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* API Keys */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">API Keys</CardTitle>
          <CardDescription>
            Manage your third-party API integrations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="openai">OpenAI API Key</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="openai"
                  type={showOpenAI ? "text" : "password"}
                  placeholder="sk-..."
                  {...register("apiKeys.openai")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full w-9"
                  onClick={() => setShowOpenAI(!showOpenAI)}
                >
                  {showOpenAI ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gemini">Google Gemini API Key</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="gemini"
                  type={showGemini ? "text" : "password"}
                  placeholder="AIza..."
                  {...register("apiKeys.gemini")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full w-9"
                  onClick={() => setShowGemini(!showGemini)}
                >
                  {showGemini ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Account */}
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-red-600 dark:text-red-400">
            <AlertTriangle className="h-4 w-4" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Irreversible actions for your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" type="button">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your
                  account, all your resumes, analyses, and personal data from our
                  servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-red-600 hover:bg-red-700">
                  Yes, delete my account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={isSaving || !formState.isDirty}
          className="min-w-[140px]"
        >
          {isSaving ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Saving...
            </span>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
