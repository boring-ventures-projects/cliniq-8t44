import { UserRole } from '@prisma/client'
import type { NavGroup } from './navigation'

export interface RoutePermission {
  path: string
  roles: UserRole[]
}

// Define qué roles pueden acceder a qué rutas
export const routePermissions: RoutePermission[] = [
  // Super Admin - Acceso total
  { path: '/dashboard/super-admin', roles: [UserRole.SUPER_ADMIN] },
  { path: '/dashboard/super-admin/analytics', roles: [UserRole.SUPER_ADMIN] },
  { path: '/dashboard/super-admin/organizations', roles: [UserRole.SUPER_ADMIN] },
  { path: '/dashboard/super-admin/doctors', roles: [UserRole.SUPER_ADMIN] },
  { path: '/dashboard/super-admin/users', roles: [UserRole.SUPER_ADMIN] },

  // Clinic Admin - Gestión de clínica
  { path: '/dashboard/admin', roles: [UserRole.CLINIC_ADMIN] },
  { path: '/dashboard/admin/doctors', roles: [UserRole.CLINIC_ADMIN] },
  { path: '/dashboard/admin/appointments', roles: [UserRole.CLINIC_ADMIN] },
  { path: '/dashboard/admin/settings', roles: [UserRole.CLINIC_ADMIN] },

  // Doctor - Gestión de citas propias
  { path: '/dashboard/doctor', roles: [UserRole.DOCTOR] },
  { path: '/dashboard/doctor/appointments', roles: [UserRole.DOCTOR] },

  // Rutas comunes
  { path: '/dashboard', roles: [UserRole.SUPER_ADMIN, UserRole.CLINIC_ADMIN, UserRole.DOCTOR] },
  { path: '/profile', roles: [UserRole.SUPER_ADMIN, UserRole.CLINIC_ADMIN, UserRole.DOCTOR] },
]

// Función para verificar si un rol tiene acceso a una ruta
export function hasAccess(pathname: string, userRole: UserRole | null): boolean {
  if (!userRole) return false

  // Super admin siempre tiene acceso total
  if (userRole === UserRole.SUPER_ADMIN) return true

  // Buscar la ruta exacta o el prefijo más cercano
  const permission = routePermissions.find(perm =>
    pathname === perm.path || pathname.startsWith(`${perm.path}/`)
  )

  if (!permission) return false

  return permission.roles.includes(userRole)
}

// Función para filtrar elementos de navegación según el rol
export function filterNavigationByRole(navigation: NavGroup[], userRole: UserRole | null): NavGroup[] {
  if (!userRole) return []

  const filtered = navigation
    .filter(group => group.roles.includes(userRole as any))
    .map(group => ({
      ...group,
      items: group.items.filter(item => item.roles.includes(userRole as any))
    }))
    .filter(group => group.items.length > 0)

  return filtered
}

// Función para obtener la ruta de inicio según el rol
export function getDefaultRouteByRole(userRole: UserRole | null): string {
  if (!userRole) return '/auth/login'

  switch (userRole) {
    case UserRole.SUPER_ADMIN:
      return '/dashboard/super-admin'
    case UserRole.CLINIC_ADMIN:
      return '/dashboard/admin'
    case UserRole.DOCTOR:
      return '/dashboard/doctor'
    default:
      return '/dashboard'
  }
}

// Configuración de permisos específicos por rol
export const rolePermissions = {
  [UserRole.SUPER_ADMIN]: {
    canManageAllClinics: true,
    canViewAllData: true,
    canManageSubscriptions: true,
    canManageUsers: true,
    canManageDoctors: true,
    canManagePatients: true,
    canManageAppointments: true,
    canConfigureSystem: true,
  },
  [UserRole.CLINIC_ADMIN]: {
    canManageAllClinics: false,
    canViewAllData: false,
    canManageSubscriptions: false,
    canManageUsers: false,
    canManageDoctors: true, // Solo de su clínica
    canManageAppointments: true, // Solo de su clínica
    canConfigureSystem: false,
    canConfigureClinic: true,
  },
  [UserRole.DOCTOR]: {
    canManageAllClinics: false,
    canViewAllData: false,
    canManageSubscriptions: false,
    canManageUsers: false,
    canManageDoctors: false,
    canManagePatients: false, // Solo puede ver
    canManageAppointments: true, // Solo sus propias citas
    canConfigureSystem: false,
    canViewOwnAppointments: true,
  },
  [UserRole.STAFF]: {
    canManageAllClinics: false,
    canViewAllData: false,
    canManageSubscriptions: false,
    canManageUsers: false,
    canManageDoctors: false,
    canManagePatients: false,
    canManageAppointments: false,
    canConfigureSystem: false,
  }
}