"use client"

import { useState, useEffect, useCallback } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Save, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useAppStore } from "@/store"
import { toast } from "sonner"

const schema = z.object({
  profileVisibility: z.enum(["public", "private"]),
  resumeSharing: z.boolean(),
})

type FormValues = z.infer<typeof schema>

export default function PrivacySettings() {
  const { updateSettings } = useAppStore()
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { profileVisibility: "public", resumeSharing: true },
  })

  const { handleSubmit, watch, setValue, formState } = form
  const watched = watch()

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      form.reset({
        profileVisibility: data.profileVisibility,
        resumeSharing: data.resumeSharing,
      })
    } catch {
      toast.error("Failed to load privacy settings")
    } finally {
      setLoading(false)
    }
  }, [form])

  useEffect(() => { fetchSettings() }, [fetchSettings])

  const onSubmit = async (data: FormValues) => {
    setIsSaving(true)
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error("Failed to save")
      updateSettings(data)
      form.reset(data)
      toast.success("Privacy settings saved!")
    } catch {
      toast.error("Failed to save privacy settings")
    } finally {
      setIsSaving(false)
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
          <CardTitle className="text-base">{"Privacy"}</CardTitle>
          <CardDescription>{"Control who can see your profile and resumes"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{"Profile Visibility"}</Label>
            <p className="text-xs text-muted-foreground">{"Control who can see your profile"}</p>
            <div className="flex gap-3 pt-1">
              {(["public", "private"] as const).map((v) => (
                <Button
                  key={v}
                  type="button"
                  variant={watched.profileVisibility === v ? "default" : "outline"}
                  className="flex-1 capitalize"
                  onClick={() => setValue("profileVisibility", v, { shouldDirty: true })}
                >
                  {v}
                </Button>
              ))}
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>{"Resume Sharing"}</Label>
              <p className="text-xs text-muted-foreground">
                {"Allow recruiters to view your resumes"}
              </p>
            </div>
            <Switch
              checked={watched.resumeSharing}
              onCheckedChange={(v) => setValue("resumeSharing", v, { shouldDirty: true })}
            />
          </div>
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
