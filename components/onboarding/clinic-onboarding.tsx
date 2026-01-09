"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Building2, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"

interface ClinicOnboardingProps {
  userId: string
  onSuccess?: () => void
}

export function ClinicOnboarding({ userId, onSuccess }: ClinicOnboardingProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    phone: "",
    email: "",
    address: ""
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Auto-generate slug from name
    if (name === 'name') {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()

      setFormData(prev => ({
        ...prev,
        slug
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.slug) {
      setError("Name and slug are required")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Create organization
      const orgResponse = await fetch('/api/organizations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (!orgResponse.ok) {
        const errorData = await orgResponse.json()
        throw new Error(errorData.error || 'Failed to create organization')
      }

      const organization = await orgResponse.json()

      // Marcar como exitoso para prevenir re-submit
      setIsSuccess(true)

      // El backend ya actualiza el organizationId del usuario automáticamente
      // Invalidar el cache del usuario para forzar re-fetch
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })

      // Esperar un momento para que se actualice el cache
      await new Promise(resolve => setTimeout(resolve, 500))

      if (onSuccess) {
        onSuccess()
      } else {
        // Redirigir al dashboard principal para que el guard decida la ruta
        window.location.href = '/dashboard'
      }
    } catch (err) {
      console.error('Error creating clinic:', err)
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  // Si ya fue exitoso, mostrar mensaje de carga
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <CardTitle className="text-xl mb-2">¡Clínica creada exitosamente!</CardTitle>
            <CardDescription>Redirigiendo al dashboard...</CardDescription>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Bienvenido a Clinic AI</CardTitle>
          <CardDescription>
            Para comenzar, necesitas crear tu clínica
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la Clínica *</Label>
              <Input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="ej. Clínica San Rafael"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">URL de la Clínica *</Label>
              <Input
                id="slug"
                name="slug"
                type="text"
                value={formData.slug}
                onChange={handleInputChange}
                placeholder="ej. clinica-san-rafael"
                required
              />
              <p className="text-xs text-muted-foreground">
                Esta será la URL única de tu clínica
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe tu clínica..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+591 7 123-4567"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="contacto@clinica.bo"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Dirección</Label>
              <Input
                id="address"
                name="address"
                type="text"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Av. Principal #123, La Paz, Bolivia"
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading || isSuccess}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSuccess ? 'Clínica creada...' : 'Crear Clínica'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}