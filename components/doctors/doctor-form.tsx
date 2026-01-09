"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Save, X, Stethoscope, Loader2 } from "lucide-react"
import { useCurrentUser } from "@/lib/hooks/use-current-user-query"
import type { DoctorWithSchedules } from "@/lib/types"

interface DoctorFormProps {
  doctor?: Partial<DoctorWithSchedules> & {
    id?: string
    name?: string
    email?: string | null
    phone?: string | null
    specialization?: string
    licenseNumber?: string | null
    organizationId?: string
  }
  organizations?: Array<{
    id: string
    name: string
  }>
  onSave?: (data: DoctorFormData) => Promise<void>
  onCancel?: () => void
}

interface DoctorFormData {
  name: string
  email?: string
  phone?: string
  specialization: string
  licenseNumber?: string
  organizationId?: string
}

export function DoctorForm({ doctor, organizations = [], onSave, onCancel }: DoctorFormProps) {
  const { user } = useCurrentUser()
  const [formData, setFormData] = useState<DoctorFormData>({
    name: doctor?.name || "",
    email: doctor?.email || "",
    phone: doctor?.phone || "",
    specialization: doctor?.specialization || "",
    licenseNumber: doctor?.licenseNumber || "",
    organizationId: doctor?.organizationId || user?.organizationId || organizations[0]?.id || ""
  })

  const [error, setError] = useState<string | null>(null)

  const specializations = [
    "Medicina General",
    "Cardiología",
    "Pediatría",
    "Ginecología",
    "Traumatología",
    "Dermatología",
    "Neurología",
    "Oftalmología",
    "Otorrinolaringología",
    "Psiquiatría",
    "Radiología",
    "Anestesiología",
    "Cirugía General",
    "Urología",
    "Endocrinología"
  ]

  const handleInputChange = (field: keyof DoctorFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    setError(null)
  }

  const checkEmailExists = async (email: string): Promise<boolean> => {
    if (!email) return false
    try {
      const params = new URLSearchParams({ email })
      if (doctor?.id) {
        params.append('excludeId', doctor.id)
      }
      const response = await fetch(`/api/doctors/check-email?${params}`)
      if (response.ok) {
        const data = await response.json()
        return data.success ? data.data.exists : false
      }
    } catch (error) {
      console.error('Error checking email:', error)
    }
    return false
  }

  const validateForm = async (): Promise<boolean> => {
    if (!formData.name.trim()) {
      setError("Name is required")
      return false
    }
    if (!formData.specialization) {
      setError("Specialization is required")
      return false
    }
    if (!formData.organizationId && organizations.length > 0) {
      setError("Organization is required")
      return false
    }

    // Check for duplicate email if email is provided and we're creating a new doctor
    if (formData.email && formData.email.trim() && !doctor?.id) {
      const emailExists = await checkEmailExists(formData.email)
      if (emailExists) {
        setError(`Ya existe un doctor con el email ${formData.email}`)
        return false
      }
    }

    return true
  }

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!(await validateForm())) {
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      // Call onSave callback with form data
      // The parent component is responsible for the actual mutation
      await onSave?.(formData)
    } catch (error) {
      console.error("Error saving doctor:", error)
      setError(error instanceof Error ? error.message : "Failed to save doctor")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <CardTitle>
            {doctor?.id ? "Edit Doctor" : "New Doctor"}
          </CardTitle>
        </div>
        <CardDescription>
          {doctor?.id
            ? "Update doctor information and credentials"
            : "Add a new medical professional to the system"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Dr. María González"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="specialization">Specialization *</Label>
              <select
                id="specialization"
                value={formData.specialization}
                onChange={(e) => handleInputChange("specialization", e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="">Select specialization</option>
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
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
                placeholder="maria.gonzalez@clinic.bo"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="+591 7 123-4567"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="licenseNumber">Medical License Number</Label>
              <Input
                id="licenseNumber"
                value={formData.licenseNumber}
                onChange={(e) => handleInputChange("licenseNumber", e.target.value)}
                placeholder="LP-12345"
              />
            </div>
            {organizations.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="organization">Organization</Label>
                <select
                  id="organization"
                  value={formData.organizationId}
                  onChange={(e) => handleInputChange("organizationId", e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  <option value="">Select organization</option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>


          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Stethoscope className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Doctor Preview</span>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <p><strong>Name:</strong> {formData.name || "Not specified"}</p>
              <p><strong>Specialization:</strong> {formData.specialization || "Not specified"}</p>
              <p><strong>Email:</strong> {formData.email || "Not specified"}</p>
              <p><strong>Phone:</strong> {formData.phone || "Not specified"}</p>
              <p><strong>License:</strong> {formData.licenseNumber || "Not specified"}</p>
            </div>
          </div>

          <div className="flex space-x-2 pt-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {doctor?.id ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {doctor?.id ? "Update Doctor" : "Create Doctor"}
                </>
              )}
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