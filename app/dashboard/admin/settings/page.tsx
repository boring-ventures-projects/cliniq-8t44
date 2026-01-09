'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Settings, Building2, Phone, Save } from "lucide-react"
import KnowledgeUpload from "@/components/organizations/knowledge-upload"
import { useOrganizationStore } from "@/lib/stores/organization-store"

export default function ClinicSettingsPage() {
  const currentOrg = useOrganizationStore((s) => s.currentOrganization)
  const clinicId = currentOrg?.id || ''
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configuración de Clínica</h1>
          <p className="text-muted-foreground">
            Configura los datos de tu clínica
          </p>
        </div>
        <Button>
          <Save className="mr-2 h-4 w-4" />
          Guardar Cambios
        </Button>
      </div>

      <div className="grid gap-6">
        {/* Información Básica */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Información Básica
            </CardTitle>
            <CardDescription>
              Datos generales de la clínica
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="clinic-name">Nombre de la Clínica</Label>
                <Input id="clinic-name" placeholder="Clínica Ejemplo" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clinic-slug">Identificador Único</Label>
                <Input id="clinic-slug" placeholder="clinica-ejemplo" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="clinic-description">Descripción</Label>
              <Textarea
                id="clinic-description"
                placeholder="Descripción de la clínica..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Información de Contacto */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Información de Contacto
            </CardTitle>
            <CardDescription>
              Datos de contacto de la clínica
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="clinic-phone">Teléfono</Label>
                <Input id="clinic-phone" placeholder="+591 123 4567" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clinic-email">Email</Label>
                <Input id="clinic-email" type="email" placeholder="info@clinica.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="clinic-address">Dirección</Label>
              <Textarea
                id="clinic-address"
                placeholder="Dirección completa de la clínica..."
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {/* Configuraciones de Sistema */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Configuraciones del Sistema
            </CardTitle>
            <CardDescription>
              Configuraciones específicas del sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="appointment-duration">Duración de Cita (minutos)</Label>
                <Input id="appointment-duration" type="number" placeholder="30" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="working-hours">Horario de Trabajo</Label>
                <Input id="working-hours" placeholder="8:00 AM - 6:00 PM" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Base de conocimiento (RAG) */}
        <KnowledgeUpload clinicId={clinicId} />
      </div>
    </div>
  )
}