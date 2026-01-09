"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export function DoctorRestricted() {
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="h-6 w-6 text-yellow-600" />
          </div>
          <CardTitle className="text-xl">Acceso Restringido</CardTitle>
          <CardDescription>
            Tu cuenta de doctor debe ser activada por un administrador de clínica
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground text-center">
            <p>Para acceder al sistema, necesitas que un administrador:</p>
            <ul className="list-disc list-inside mt-2 text-left space-y-1">
              <li>Te asigne a una clínica</li>
              <li>Configure tu perfil de doctor</li>
              <li>Active tu cuenta</li>
            </ul>
          </div>

          <div className="text-sm bg-blue-50 text-blue-800 p-3 rounded-md">
            <p><strong>¿Qué hacer ahora?</strong></p>
            <p>Contacta al administrador de tu clínica para que active tu cuenta.</p>
          </div>

          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}