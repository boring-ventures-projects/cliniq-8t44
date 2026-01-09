'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useRolePermissions, useDefaultRoute } from '@/lib/hooks/use-role-permissions'
import { Loader2 } from 'lucide-react'

export default function Dashboard() {
  const router = useRouter()
  const { user, loading, role } = useRolePermissions()
  const defaultRoute = useDefaultRoute()

  useEffect(() => {
    if (!loading && user && role) {
      // Siempre redirigir al dashboard específico del rol
      console.log('🔄 Redirigiendo a:', defaultRoute)
      router.replace(defaultRoute)
    }
  }, [loading, user, role, defaultRoute, router])

  // Mostrar loading mientras se obtiene el usuario y se redirige
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="text-muted-foreground">
          {loading ? 'Cargando dashboard...' : 'Redirigiendo a tu panel...'}
        </p>
      </div>
    </div>
  )
}