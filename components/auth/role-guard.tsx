'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useRolePermissions, useCanAccessRoute, useDefaultRoute } from '@/lib/hooks/use-role-permissions'
import { Loader2 } from 'lucide-react'

interface RoleGuardProps {
  children: React.ReactNode
  allowedRoles?: ('SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DOCTOR')[]
  fallbackRoute?: string
}

export function RoleGuard({
  children,
  allowedRoles,
  fallbackRoute
}: RoleGuardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { role, loading, user } = useRolePermissions()
  const canAccess = useCanAccessRoute(pathname)
  const defaultRoute = useDefaultRoute()

  useEffect(() => {
    if (loading) return

    // Si no hay usuario autenticado, redirigir al login
    if (!user) {
      router.push('/auth/login')
      return
    }

    // Si no tiene rol asignado, redirigir al dashboard general
    if (!role) {
      router.push('/dashboard')
      return
    }

    // Si hay roles específicos permitidos, verificar acceso
    if (allowedRoles && !allowedRoles.includes(role)) {
      router.push(fallbackRoute || defaultRoute)
      return
    }

    // Verificar acceso a la ruta actual
    if (!canAccess) {
      router.push(fallbackRoute || defaultRoute)
      return
    }

    // Si está en /dashboard y tiene un rol específico, redirigir a su dashboard
    if (pathname === '/dashboard' && role) {
      router.push(defaultRoute)
      return
    }
  }, [user, role, loading, pathname, router, allowedRoles, fallbackRoute, canAccess, defaultRoute])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-muted-foreground">Verificando permisos...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-muted-foreground">Redirigiendo al login...</p>
        </div>
      </div>
    )
  }

  if (!role) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4 text-center">
          <div className="text-6xl">⚠️</div>
          <h1 className="text-2xl font-bold">Sin Permisos</h1>
          <p className="text-muted-foreground">
            Tu cuenta no tiene un rol asignado. Contacta al administrador.
          </p>
        </div>
      </div>
    )
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-muted-foreground">Redirigiendo...</p>
        </div>
      </div>
    )
  }

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="text-muted-foreground">Redirigiendo...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

// Componente específico para rutas de Super Admin
export function SuperAdminGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN']}>
      {children}
    </RoleGuard>
  )
}

// Componente específico para rutas de Admin de Clínica
export function ClinicAdminGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['CLINIC_ADMIN']}>
      {children}
    </RoleGuard>
  )
}

// Componente específico para rutas de Doctor
export function DoctorGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['DOCTOR']}>
      {children}
    </RoleGuard>
  )
}

// Componente para rutas que pueden acceder Admins (Super Admin + Clinic Admin)
export function AdminGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN', 'CLINIC_ADMIN']}>
      {children}
    </RoleGuard>
  )
}