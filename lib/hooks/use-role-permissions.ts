'use client'

import { useCurrentUser } from './use-current-user-query'

export type UserRole = 'SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DOCTOR'

export interface RolePermissions {
  canViewSuperAdmin: boolean
  canViewClinicAdmin: boolean
  canViewDoctor: boolean
  canManageUsers: boolean
  canManageOrganizations: boolean
  canManageDoctors: boolean
  canManagePatients: boolean
  canManageAppointments: boolean
  canViewAnalytics: boolean
}

export function useRolePermissions(): RolePermissions & {
  user: any | null
  loading: boolean
  role: UserRole | null
} {
  const { user, loading } = useCurrentUser()

  const role = user?.role as UserRole || null

  const permissions: RolePermissions = {
    // Super Admin - Acceso total
    canViewSuperAdmin: role === 'SUPER_ADMIN',
    canViewClinicAdmin: role === 'SUPER_ADMIN' || role === 'CLINIC_ADMIN',
    canViewDoctor: role === 'SUPER_ADMIN' || role === 'CLINIC_ADMIN' || role === 'DOCTOR',

    // Gestión de usuarios (solo Super Admin)
    canManageUsers: role === 'SUPER_ADMIN',
    canManageOrganizations: role === 'SUPER_ADMIN',

    // Gestión de doctores (Super Admin y Clinic Admin)
    canManageDoctors: role === 'SUPER_ADMIN' || role === 'CLINIC_ADMIN',

    // Gestión de pacientes (Super Admin, Clinic Admin y Doctores)
    canManagePatients: role === 'SUPER_ADMIN' || role === 'CLINIC_ADMIN' || role === 'DOCTOR',

    // Gestión de citas (todos los roles)
    canManageAppointments: role === 'SUPER_ADMIN' || role === 'CLINIC_ADMIN' || role === 'DOCTOR',

    // Analytics (Super Admin y Clinic Admin)
    canViewAnalytics: role === 'SUPER_ADMIN' || role === 'CLINIC_ADMIN',
  }

  return {
    ...permissions,
    user,
    loading,
    role
  }
}

// Hook específico para verificar si el usuario puede acceder a una ruta
export function useCanAccessRoute(route: string): boolean {
  const { role } = useRolePermissions()

  if (!role) return false

  // Rutas de Super Admin - SOLO Super Admin
  if (route.startsWith('/dashboard/super-admin')) {
    return role === 'SUPER_ADMIN'
  }

  // Rutas de Admin de Clínica - SOLO Clinic Admin
  if (route.startsWith('/dashboard/admin')) {
    return role === 'CLINIC_ADMIN'
  }

  // Rutas de Doctor - SOLO Doctor
  if (route.startsWith('/dashboard/doctor')) {
    return role === 'DOCTOR'
  }

  // Dashboard general - todos pueden acceder
  if (route === '/dashboard') {
    return true
  }

  return false
}

// Hook para obtener la ruta por defecto según el rol
export function useDefaultRoute(): string {
  const { role } = useRolePermissions()

  switch (role) {
    case 'SUPER_ADMIN':
      return '/dashboard/super-admin'
    case 'CLINIC_ADMIN':
      return '/dashboard/admin'
    case 'DOCTOR':
      return '/dashboard/doctor'
    default:
      return '/dashboard'
  }
}