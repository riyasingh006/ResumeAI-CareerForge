"use client"

import { Settings as SettingsIcon } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import SettingsForm from "@/components/settings/settings-form"

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account preferences and configuration
        </p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <SettingsForm />
        </TabsContent>

        <TabsContent value="profile">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <SettingsIcon className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Profile Settings</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Profile editing is integrated into the General tab for a unified
              experience. Update your theme, language, and preferences above.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="privacy">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <SettingsIcon className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Privacy Settings</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Privacy controls are included in the General tab. Set your profile
              visibility and resume sharing preferences there.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="api-keys">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <SettingsIcon className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">API Key Management</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              API key management is available in the General tab under the API
              Keys section. Add or update your OpenAI and Gemini keys there.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="notifications">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <SettingsIcon className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Notification Preferences</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Notification settings are configured in the General tab. Toggle
              email notifications, score alerts, and weekly digests there.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
