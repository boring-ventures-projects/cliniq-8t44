"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Settings, Save, Upload, Palette, Bell, Shield, Bot } from "lucide-react"

interface OrganizationSettingsProps {
  settings?: {
    logo?: string
    theme?: {
      primaryColor: string
      secondaryColor: string
    }
    notifications?: {
      emailNotifications: boolean
      smsNotifications: boolean
      whatsappNotifications: boolean
    }
    aiChatbot?: {
      enabled: boolean
      welcomeMessage: string
      businessHours: {
        start: string
        end: string
      }
      autoBooking: boolean
    }
    appointments?: {
      defaultDuration: number
      bufferTime: number
      maxAdvanceBooking: number
    }
  }
  onSave?: (settings: any) => void
}

export function OrganizationSettings({
  settings = {},
  onSave
}: OrganizationSettingsProps) {
  const [formData, setFormData] = useState({
    logo: settings.logo || "",
    theme: {
      primaryColor: settings.theme?.primaryColor || "#0000ff",
      secondaryColor: settings.theme?.secondaryColor || "#6b7280"
    },
    notifications: {
      emailNotifications: settings.notifications?.emailNotifications ?? true,
      smsNotifications: settings.notifications?.smsNotifications ?? false,
      whatsappNotifications: settings.notifications?.whatsappNotifications ?? true
    },
    aiChatbot: {
      enabled: settings.aiChatbot?.enabled ?? true,
      welcomeMessage: settings.aiChatbot?.welcomeMessage || "¡Hola! Soy el asistente virtual de la clínica. ¿En qué puedo ayudarte?",
      businessHours: {
        start: settings.aiChatbot?.businessHours?.start || "08:00",
        end: settings.aiChatbot?.businessHours?.end || "18:00"
      },
      autoBooking: settings.aiChatbot?.autoBooking ?? true
    },
    appointments: {
      defaultDuration: settings.appointments?.defaultDuration || 30,
      bufferTime: settings.appointments?.bufferTime || 10,
      maxAdvanceBooking: settings.appointments?.maxAdvanceBooking || 30
    }
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (section: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...(prev as any)[section],
        [field]: value
      }
    }))
  }

  const handleNestedInputChange = (section: string, subsection: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...(prev as any)[section],
        [subsection]: {
          ...(prev as any)[section][subsection],
          [field]: value
        }
      }
    }))
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      onSave?.(formData)
    } catch (error) {
      console.error("Error saving settings:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <h2 className="text-2xl font-bold">Organization Settings</h2>
        </div>
        <Button onClick={handleSubmit} disabled={isLoading}>
          <Save className="mr-2 h-4 w-4" />
          {isLoading ? "Saving..." : "Save Settings"}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Branding Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Palette className="h-4 w-4" />
              <CardTitle>Branding</CardTitle>
            </div>
            <CardDescription>Customize your organization&apos;s visual identity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Logo</Label>
              <div className="flex items-center space-x-2">
                <Input
                  value={formData.logo}
                  onChange={(e) => setFormData(prev => ({ ...prev, logo: e.target.value }))}
                  placeholder="Logo URL"
                />
                <Button variant="outline" size="sm">
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Primary Color</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    type="color"
                    value={formData.theme.primaryColor}
                    onChange={(e) => handleInputChange("theme", "primaryColor", e.target.value)}
                    className="w-12 h-10 p-1"
                  />
                  <Input
                    value={formData.theme.primaryColor}
                    onChange={(e) => handleInputChange("theme", "primaryColor", e.target.value)}
                    placeholder="#0000ff"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Secondary Color</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    type="color"
                    value={formData.theme.secondaryColor}
                    onChange={(e) => handleInputChange("theme", "secondaryColor", e.target.value)}
                    className="w-12 h-10 p-1"
                  />
                  <Input
                    value={formData.theme.secondaryColor}
                    onChange={(e) => handleInputChange("theme", "secondaryColor", e.target.value)}
                    placeholder="#6b7280"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Bell className="h-4 w-4" />
              <CardTitle>Notifications</CardTitle>
            </div>
            <CardDescription>Configure how patients receive notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="email"
                  checked={formData.notifications.emailNotifications}
                  onCheckedChange={(checked) =>
                    handleInputChange("notifications", "emailNotifications", checked)
                  }
                />
                <Label htmlFor="email">Email Notifications</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="sms"
                  checked={formData.notifications.smsNotifications}
                  onCheckedChange={(checked) =>
                    handleInputChange("notifications", "smsNotifications", checked)
                  }
                />
                <Label htmlFor="sms">SMS Notifications</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="whatsapp"
                  checked={formData.notifications.whatsappNotifications}
                  onCheckedChange={(checked) =>
                    handleInputChange("notifications", "whatsappNotifications", checked)
                  }
                />
                <Label htmlFor="whatsapp">WhatsApp Notifications</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Chatbot Settings */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bot className="h-4 w-4" />
                <CardTitle>AI WhatsApp Chatbot</CardTitle>
              </div>
              <div className="flex items-center space-x-2">
                <Label htmlFor="chatbot-enabled">Enabled</Label>
                <Checkbox
                  id="chatbot-enabled"
                  checked={formData.aiChatbot.enabled}
                  onCheckedChange={(checked) =>
                    handleInputChange("aiChatbot", "enabled", checked)
                  }
                />
              </div>
            </div>
            <CardDescription>Configure your AI-powered appointment booking assistant</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Welcome Message</Label>
              <Input
                value={formData.aiChatbot.welcomeMessage}
                onChange={(e) => handleInputChange("aiChatbot", "welcomeMessage", e.target.value)}
                placeholder="Enter welcome message for patients"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Business Hours Start</Label>
                <Input
                  type="time"
                  value={formData.aiChatbot.businessHours.start}
                  onChange={(e) => handleNestedInputChange("aiChatbot", "businessHours", "start", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Business Hours End</Label>
                <Input
                  type="time"
                  value={formData.aiChatbot.businessHours.end}
                  onChange={(e) => handleNestedInputChange("aiChatbot", "businessHours", "end", e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="auto-booking"
                checked={formData.aiChatbot.autoBooking}
                onCheckedChange={(checked) =>
                  handleInputChange("aiChatbot", "autoBooking", checked)
                }
              />
              <Label htmlFor="auto-booking">Enable Automatic Appointment Booking</Label>
            </div>
          </CardContent>
        </Card>

        {/* Appointment Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <CardTitle>Appointment Settings</CardTitle>
            </div>
            <CardDescription>Configure default appointment parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Default Duration (minutes)</Label>
              <Input
                type="number"
                value={formData.appointments.defaultDuration}
                onChange={(e) => handleInputChange("appointments", "defaultDuration", parseInt(e.target.value))}
                min="15"
                max="120"
              />
            </div>

            <div className="space-y-2">
              <Label>Buffer Time (minutes)</Label>
              <Input
                type="number"
                value={formData.appointments.bufferTime}
                onChange={(e) => handleInputChange("appointments", "bufferTime", parseInt(e.target.value))}
                min="0"
                max="30"
              />
              <p className="text-xs text-muted-foreground">
                Time between appointments for preparation
              </p>
            </div>

            <div className="space-y-2">
              <Label>Max Advance Booking (days)</Label>
              <Input
                type="number"
                value={formData.appointments.maxAdvanceBooking}
                onChange={(e) => handleInputChange("appointments", "maxAdvanceBooking", parseInt(e.target.value))}
                min="1"
                max="365"
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <CardTitle>Security & Privacy</CardTitle>
            </div>
            <CardDescription>Data protection and access control</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Button variant="outline" className="w-full">
                Configure Data Retention
              </Button>
              <Button variant="outline" className="w-full">
                Access Control Settings
              </Button>
              <Button variant="outline" className="w-full">
                Export Patient Data
              </Button>
              <Button variant="destructive" className="w-full">
                Delete Organization Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}