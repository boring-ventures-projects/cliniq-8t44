'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { UserRole } from '@prisma/client'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { hasAccess, getDefaultRouteByRole } from '@/lib/permissions'

interface RouteGuardProps {
  children: React.ReactNode
  allowedRoles?: UserRole[]
  requireAuth?: boolean
  fallbackRoute?: string
}

export function RouteGuard({
  children,
  allowedRoles = [],
  requireAuth = true,
  fallbackRoute
}: RouteGuardProps) {
  const router = useRouter()
  const { user: currentUser, loading, error } = useCurrentUser()

  useEffect(() => {
    if (loading) return

    // Si se requiere autenticación y no hay usuario
    if (requireAuth && !currentUser?.id) {
      router.push('/auth/login')
      return
    }

    // Si hay roles específicos requeridos
    if (allowedRoles.length > 0 && currentUser?.role) {
      const hasPermission = allowedRoles.includes(currentUser.role)

      if (!hasPermission) {
        // Redirigir a la ruta por defecto del rol del usuario
        const defaultRoute = fallbackRoute || getDefaultRouteByRole(currentUser.role)
        router.push(defaultRoute)
        return
      }
    }
  }, [currentUser, loading, error, router, allowedRoles, requireAuth, fallbackRoute])

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  // Si hay error de autenticación
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600">Error de Autenticación</h2>
          <p className="text-gray-600 mt-2">{error}</p>
          <button
            onClick={() => router.push('/auth/login')}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Iniciar Sesión
          </button>
        </div>
      </div>
    )
  }

  // Si se requiere autenticación y no hay usuario
  if (requireAuth && !currentUser?.id) {
    return null // El efecto ya maneja la redirección
  }

  // Si hay roles específicos y el usuario no tiene permiso
  if (allowedRoles.length > 0 && currentUser?.role && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600">Acceso Denegado</h2>
          <p className="text-gray-600 mt-2">
            No tienes permisos para acceder a esta página.
          </p>
          <button
            onClick={() => router.push(getDefaultRouteByRole(currentUser!.role))}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Ir al Dashboard
          </button>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

// Componente específico para páginas de Super Admin
export function SuperAdminGuard({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard allowedRoles={[UserRole.SUPER_ADMIN]}>
      {children}
    </RouteGuard>
  )
}

// Componente específico para páginas de Clinic Admin
export function ClinicAdminGuard({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard allowedRoles={[UserRole.CLINIC_ADMIN, UserRole.SUPER_ADMIN]}>
      {children}
    </RouteGuard>
  )
}

// Componente específico para páginas de Doctor
export function DoctorGuard({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard allowedRoles={[UserRole.DOCTOR, UserRole.SUPER_ADMIN]}>
      {children}
    </RouteGuard>
  )
}