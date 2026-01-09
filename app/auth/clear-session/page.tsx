"use client"

import { useEffect, useState } from 'react'
import { clearUserSession } from '@/lib/utils/session-utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, CheckCircle, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ClearSessionPage() {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'clearing' | 'cleared' | 'error'>('idle')

  const handleClearSession = async () => {
    setStatus('clearing')
    try {
      await clearUserSession()
      setStatus('cleared')

      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push('/auth/login')
      }, 2000)
    } catch (error) {
      console.error('Error clearing session:', error)
      setStatus('error')
    }
  }

  // Auto-clear if accessed with ?auto=true
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('auto') === 'true') {
      handleClearSession()
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
            {status === 'cleared' ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            )}
          </div>
          <CardTitle>Limpiar Sesión</CardTitle>
          <CardDescription>
            {status === 'cleared'
              ? 'Sesión limpiada exitosamente'
              : 'Limpia tu sesión de autenticación si tienes problemas para acceder'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === 'idle' && (
            <>
              <div className="text-sm text-muted-foreground">
                <p>Esta acción:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Cerrará tu sesión actual</li>
                  <li>Limpiará todos los tokens guardados</li>
                  <li>Te redirigirá al login</li>
                </ul>
              </div>

              <Button
                onClick={handleClearSession}
                className="w-full"
                variant="destructive"
              >
                Limpiar Sesión
              </Button>
            </>
          )}

          {status === 'clearing' && (
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Limpiando sesión...</p>
            </div>
          )}

          {status === 'cleared' && (
            <div className="text-center">
              <p className="text-sm text-green-600 mb-4">
                Sesión limpiada exitosamente. Redirigiendo al login...
              </p>
              <Button
                onClick={() => router.push('/auth/login')}
                className="w-full"
              >
                Ir al Login
              </Button>
            </div>
          )}

          {status === 'error' && (
            <div className="text-center">
              <p className="text-sm text-destructive mb-4">
                Error al limpiar la sesión. Intenta cerrar el navegador y volver a abrir.
              </p>
              <Button
                onClick={handleClearSession}
                variant="outline"
                className="w-full"
              >
                Intentar de Nuevo
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}