"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { User, Save, X, Phone, Mail, Calendar } from "lucide-react"

interface PatientFormProps {
  patient?: {
    id?: string
    name: string
    phone: string
    email?: string
    dateOfBirth?: string
    status: "active" | "inactive"
    notes?: string
  }
  onSave?: (data: {
    name: string
    phone: string
    email: string
    dateOfBirth: string
    status: string
    notes: string
  }) => void
  onCancel?: () => void
}

export function PatientForm({ patient, onSave, onCancel }: PatientFormProps) {
  const [formData, setFormData] = useState({
    name: patient?.name || "",
    phone: patient?.phone || "",
    email: patient?.email || "",
    dateOfBirth: patient?.dateOfBirth || "",
    status: patient?.status || "active",
    notes: patient?.notes || ""
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      onSave?.(formData)
    } catch (error) {
      console.error("Error saving patient:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const calculateAge = (dateOfBirth: string) => {
    if (!dateOfBirth) return null
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <CardTitle>
            {patient?.id ? "Edit Patient" : "New Patient"}
          </CardTitle>
        </div>
        <CardDescription>
          {patient?.id
            ? "Update patient information and contact details"
            : "Add a new patient to the system"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Juan Pérez"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="+591 7 123-4567"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="juan.perez@email.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
              />
              {formData.dateOfBirth && (
                <p className="text-xs text-muted-foreground">
                  Age: {calculateAge(formData.dateOfBirth)} years old
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <div className="flex space-x-2">
              {["active", "inactive"].map((status) => (
                <Button
                  key={status}
                  type="button"
                  variant={formData.status === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleInputChange("status", status)}
                >
                  <Badge
                    variant={status === "active" ? "default" : "secondary"}
                    className="mr-2"
                  >
                    {status}
                  </Badge>
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Medical Notes</Label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              placeholder="Medical history, allergies, special conditions..."
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              rows={4}
            />
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Patient Preview</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Name:</span>
                </div>
                <p className="text-muted-foreground">
                  {formData.name || "Not specified"}
                </p>
              </div>
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Phone:</span>
                </div>
                <p className="text-muted-foreground">
                  {formData.phone || "Not specified"}
                </p>
              </div>
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Email:</span>
                </div>
                <p className="text-muted-foreground">
                  {formData.email || "Not specified"}
                </p>
              </div>
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Age:</span>
                </div>
                <p className="text-muted-foreground">
                  {formData.dateOfBirth
                    ? `${calculateAge(formData.dateOfBirth)} years old`
                    : "Not specified"
                  }
                </p>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-center space-x-2 mb-2">
                <span className="font-medium">Status:</span>
              </div>
              <Badge variant={formData.status === "active" ? "default" : "secondary"}>
                {formData.status}
              </Badge>
            </div>
          </div>

          <div className="flex space-x-2 pt-4">
            <Button type="submit" disabled={isLoading}>
              <Save className="mr-2 h-4 w-4" />
              {isLoading ? "Saving..." : "Save Patient"}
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