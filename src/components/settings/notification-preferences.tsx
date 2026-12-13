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
  emailNotifications: z.boolean(),
  atsScoreAlerts: z.boolean(),
  weeklyDigest: z.boolean(),
})

type FormValues = z.infer<typeof schema>

export default function NotificationPreferences() {
  const { updateSettings } = useAppStore()
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { emailNotifications: true, atsScoreAlerts: true, weeklyDigest: true },
  })

  const { handleSubmit, watch, setValue, formState } = form
  const watched = watch()

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      form.reset({
        emailNotifications: data.emailNotifications,
        atsScoreAlerts: data.atsScoreAlerts,
        weeklyDigest: data.weeklyDigest,
      })
    } catch {
      toast.error("Failed to load notification settings")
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
      toast.success("Notification settings saved!")
    } catch {
      toast.error("Failed to save notification settings")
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
          <CardTitle className="text-base">{"Notifications"}</CardTitle>
          <CardDescription>{"Manage your notification preferences"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>{"Email Notifications"}</Label>
              <p className="text-xs text-muted-foreground">
                {"Receive email updates about your resume analyses"}
              </p>
            </div>
            <Switch
              checked={watched.emailNotifications}
              onCheckedChange={(v) => setValue("emailNotifications", v, { shouldDirty: true })}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>{"Score Alerts"}</Label>
              <p className="text-xs text-muted-foreground">
                {"Get notified when your ATS score changes"}
              </p>
            </div>
            <Switch
              checked={watched.atsScoreAlerts}
              onCheckedChange={(v) => setValue("atsScoreAlerts", v, { shouldDirty: true })}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>{"Weekly Digest"}</Label>
              <p className="text-xs text-muted-foreground">
                {"Receive a weekly summary of your activity"}
              </p>
            </div>
            <Switch
              checked={watched.weeklyDigest}
              onCheckedChange={(v) => setValue("weeklyDigest", v, { shouldDirty: true })}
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
