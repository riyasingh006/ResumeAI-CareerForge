"use client"

import { useState, useEffect, useCallback } from "react"
import { KeyRound, Eye, EyeOff, Trash2, Loader2, Check, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { toast } from "sonner"

export default function ApiKeysForm() {
  const [loading, setLoading] = useState(true)
  const [showOpenAI, setShowOpenAI] = useState(false)
  const [showGemini, setShowGemini] = useState(false)
  const [openaiValue, setOpenaiValue] = useState("")
  const [geminiValue, setGeminiValue] = useState("")
  const [openaiHasExisting, setOpenaiHasExisting] = useState(false)
  const [geminiHasExisting, setGeminiHasExisting] = useState(false)
  const [deletingKey, setDeletingKey] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const fetchKeys = useCallback(async () => {
    try {
      const res = await fetch("/api/settings")
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      setOpenaiHasExisting(data.hasOpenaiKey)
      setGeminiHasExisting(data.hasGeminiKey)
    } catch {
      toast.error("Failed to load API key status")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchKeys() }, [fetchKeys])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const payload: Record<string, string> = {}
      if (openaiValue && !openaiValue.includes("****")) payload.openaiKey = openaiValue
      if (geminiValue && !geminiValue.includes("****")) payload.geminiKey = geminiValue

      if (Object.keys(payload).length === 0) {
        toast.info("No changes to save")
        setIsSaving(false)
        return
      }

      const res = await fetch("/api/settings/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("Failed to save")

      if (payload.openaiKey) { setOpenaiValue(""); setOpenaiHasExisting(true) }
      if (payload.geminiKey) { setGeminiValue(""); setGeminiHasExisting(true) }
      toast.success("API keys saved!")
    } catch {
      toast.error("Failed to save API keys")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteKey = async (key: "openai" | "gemini") => {
    setDeletingKey(key)
    try {
      const res = await fetch("/api/settings/api-keys", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      })
      if (!res.ok) throw new Error("Failed to delete")
      if (key === "openai") { setOpenaiValue(""); setOpenaiHasExisting(false) }
      else { setGeminiValue(""); setGeminiHasExisting(false) }
      toast.success(key === "openai" ? "OpenAI API key deleted" : "Gemini API key deleted")
    } catch {
      toast.error("Failed to delete API key")
    } finally {
      setDeletingKey(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
      </div>
    )
  }

  const hasChanges = openaiValue !== "" || geminiValue !== ""

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="h-4 w-4" />
          {"API Keys"}
        </CardTitle>
        <CardDescription>{"Manage your third-party API integrations"}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* OpenAI */}
        <div className="space-y-2">
          <Label>{"OpenAI API Key"}</Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                type={showOpenAI ? "text" : "password"}
                placeholder={openaiHasExisting && !openaiValue ? "••••••••" : "sk-..."}
                value={openaiValue}
                onChange={(e) => setOpenaiValue(e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full w-9"
                onClick={() => setShowOpenAI(!showOpenAI)}
              >
                {showOpenAI ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            {openaiHasExisting && (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                disabled={deletingKey === "openai"}
                onClick={() => handleDeleteKey("openai")}
              >
                {deletingKey === "openai" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
          {openaiHasExisting && !openaiValue && (
            <p className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <Check className="h-3 w-3" /> {"Key saved"}
            </p>
          )}
        </div>

        {/* Gemini */}
        <div className="space-y-2">
          <Label>{"Google Gemini API Key"}</Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                type={showGemini ? "text" : "password"}
                placeholder={geminiHasExisting && !geminiValue ? "••••••••" : "AIza..."}
                value={geminiValue}
                onChange={(e) => setGeminiValue(e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full w-9"
                onClick={() => setShowGemini(!showGemini)}
              >
                {showGemini ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            {geminiHasExisting && (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                disabled={deletingKey === "gemini"}
                onClick={() => handleDeleteKey("gemini")}
              >
                {deletingKey === "gemini" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
          {geminiHasExisting && !geminiValue && (
            <p className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <Check className="h-3 w-3" /> {"Key saved"}
            </p>
          )}
        </div>

        {hasChanges && (
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {"Saving..."}
                </span>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {"Save Keys"}
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
