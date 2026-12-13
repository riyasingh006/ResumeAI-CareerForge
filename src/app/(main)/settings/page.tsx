"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import SettingsForm from "@/components/settings/settings-form"
import ProfileForm from "@/components/settings/profile-form"
import NotificationPreferences from "@/components/settings/notification-preferences"
import PrivacySettings from "@/components/settings/privacy-settings"
import ApiKeysForm from "@/components/settings/api-keys-form"

export default function SettingsPage() {

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{"Settings"}</h1>
        <p className="text-sm text-muted-foreground">
          {"Manage your account preferences and configuration"}
        </p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="general">{"General"}</TabsTrigger>
          <TabsTrigger value="profile">{"Profile"}</TabsTrigger>
          <TabsTrigger value="notifications">{"Notifications"}</TabsTrigger>
          <TabsTrigger value="privacy">{"Privacy"}</TabsTrigger>
          <TabsTrigger value="api-keys">{"API Keys"}</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <SettingsForm />
        </TabsContent>

        <TabsContent value="profile">
          <ProfileForm />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationPreferences />
        </TabsContent>

        <TabsContent value="privacy">
          <PrivacySettings />
        </TabsContent>

        <TabsContent value="api-keys">
          <ApiKeysForm />
        </TabsContent>
      </Tabs>
    </div>
  )
}
