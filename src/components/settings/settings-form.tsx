"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Save,
  Sun,
  Moon,
  Monitor,
  Trash2,
  AlertTriangle,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/store"
import { signOut } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const settingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  language: z.string(),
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

export default function SettingsForm() {
  const { updateSettings, setTheme: applyTheme } = useAppStore()
  const { setTheme: setNextTheme } = useTheme()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)

  const THEMES = [
    { value: "light" as const, label: "Light", icon: Sun, desc: "Clean and bright", preview: "bg-white border-gray-200" },
    { value: "dark" as const, label: "Dark", icon: Moon, desc: "Easy on the eyes", preview: "bg-gray-900 border-gray-700" },
    { value: "system" as const, label: "System", icon: Monitor, desc: "Match OS preference", preview: "bg-gradient-to-r from-white to-gray-900 border-gray-400" },
  ]

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { theme: "system", language: "en" },
  })

  const { handleSubmit, watch, setValue, formState } = form
  const watched = watch()

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      form.reset({ theme: data.theme, language: data.language })
      updateSettings({ theme: data.theme, language: data.language })
    } catch {
      toast.error("Failed to load settings")
    } finally {
      setLoading(false)
    }
  }, [form, updateSettings])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const onSubmit = async (data: SettingsFormValues) => {
    setIsSaving(true)
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error("Failed to save")
      updateSettings(data)
      applyTheme(data.theme)
      setNextTheme(data.theme)
      document.documentElement.lang = data.language
      localStorage.setItem("resumeai-lang", data.language)
      form.reset(data)
      toast.success("Settings saved!")
    } catch {
      toast.error("Failed to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleThemeChange = (value: "light" | "dark" | "system") => {
    setValue("theme", value, { shouldDirty: true })
    applyTheme(value)
    setNextTheme(value)
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") return
    setIsDeleting(true)
    try {
      const res = await fetch("/api/settings/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "DELETE" }),
      })
      if (!res.ok) throw new Error("Failed to delete")
      await signOut()
      toast.success("Account deleted")
      router.push("/")
    } catch {
      toast.error("Failed to delete account")
    } finally {
      setIsDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{"Appearance"}</CardTitle>
          <CardDescription>{"Customize the look and feel"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Label className="text-sm font-medium">{"Theme"}</Label>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map((theme) => {
              const Icon = theme.icon
              const isActive = watched.theme === theme.value
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => handleThemeChange(theme.value)}
                  className={cn(
                    "relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
                    isActive
                      ? "border-violet-500 bg-violet-500/5 shadow-md shadow-violet-500/10"
                      : "border-border hover:border-violet-300 hover:bg-muted/50"
                  )}
                >
                  {isActive && (
                    <Badge variant="default" className="absolute -top-2 right-2 text-[9px]">
                      {"Active"}
                    </Badge>
                  )}
                  <div className={cn("h-8 w-12 rounded-md border", theme.preview)} />
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{theme.label}</span>
                  <span className="text-[10px] text-muted-foreground">{theme.desc}</span>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{"Language & Region"}</CardTitle>
          <CardDescription>{"Set your preferred language"}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>{"Language"}</Label>
            <select
              value={watched.language}
              onChange={(e) => {
                const v = e.target.value
                setValue("language", v, { shouldDirty: true })
                document.documentElement.lang = v
                localStorage.setItem("resumeai-lang", v)
              }}
              className="w-full max-w-sm rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-red-600 dark:text-red-400">
            <AlertTriangle className="h-4 w-4" />
            {"Danger Zone"}
          </CardTitle>
          <CardDescription>{"Irreversible actions for your account"}</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" type="button">
                <Trash2 className="mr-2 h-4 w-4" />
                {"Delete Account"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{"Are you absolutely sure?"}</AlertDialogTitle>
                <AlertDialogDescription>
                  {"This action cannot be undone. This will permanently delete your account, all your resumes, analyses, and personal data."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                <Label>
                  {"Type"} <span className="font-bold text-red-600">{"DELETE"}</span> {"to confirm:"}
                </Label>
                <Input
                  className="mt-2"
                  placeholder={"Type DELETE"}
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                />
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteConfirmText("")}>
                  {"Cancel"}
                </AlertDialogCancel>
                <Button
                  variant="destructive"
                  disabled={deleteConfirmText !== "DELETE" || isDeleting}
                  onClick={handleDeleteAccount}
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {"Deleting..."}
                    </>
                  ) : (
                    "Permanently Delete Account"
                  )}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={isSaving || !formState.isDirty} className="min-w-[140px]">
          {isSaving ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {"Saving..."}
            </span>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {"Save Changes"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
