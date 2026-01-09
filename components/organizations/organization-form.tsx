"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Building2, Save, X } from "lucide-react"

interface OrganizationFormProps {
  organization?: {
    id?: string
    name: string
    slug: string
    description?: string
    phone?: string
    email?: string
    address?: string
    status: "ACTIVE" | "INACTIVE" | "SUSPENDED"
  }
  onSave?: (data: {
    name: string
    slug: string
    description: string
    phone: string
    email: string
    address: string
    status: string
  }) => void
  onCancel?: () => void
}

export function OrganizationForm({ organization, onSave, onCancel }: OrganizationFormProps) {
  const [formData, setFormData] = useState({
    name: organization?.name || "",
    slug: organization?.slug || "",
    description: organization?.description || "",
    phone: organization?.phone || "",
    email: organization?.email || "",
    address: organization?.address || "",
    status: organization?.status || "ACTIVE"
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))

    // Auto-generate slug from name
    if (field === "name") {
      const slug = value
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
      setFormData(prev => ({
        ...prev,
        slug
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      onSave?.(formData)
    } catch (error) {
      console.error("Error saving organization:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Building2 className="h-5 w-5" />
          <CardTitle>
            {organization?.id ? "Edit Organization" : "New Organization"}
          </CardTitle>
        </div>
        <CardDescription>
          {organization?.id
            ? "Update organization information and settings"
            : "Create a new healthcare organization"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Organization Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="e.g., Clínica San Rafael"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">URL Slug</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => handleInputChange("slug", e.target.value)}
                placeholder="clinica-san-rafael"
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Auto-generated from name, used in URLs
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Brief description of the organization"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="+591 2 244-5678"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="contacto@clinica.bo"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange("address", e.target.value)}
              placeholder="Av. 6 de Agosto #123, La Paz"
            />
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <div className="flex space-x-2">
              {["ACTIVE", "INACTIVE", "SUSPENDED"].map((status) => (
                <Button
                  key={status}
                  type="button"
                  variant={formData.status === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleInputChange("status", status)}
                >
                  <Badge
                    variant={
                      status === "ACTIVE" ? "default" :
                      status === "INACTIVE" ? "secondary" : "destructive"
                    }
                    className="mr-2"
                  >
                    {status}
                  </Badge>
                </Button>
              ))}
            </div>
          </div>

          <div className="flex space-x-2 pt-4">
            <Button type="submit" disabled={isLoading}>
              <Save className="mr-2 h-4 w-4" />
              {isLoading ? "Saving..." : "Save Organization"}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}