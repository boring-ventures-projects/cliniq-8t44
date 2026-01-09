import {
  Building2,
  Calendar,
  Stethoscope,
  BarChart3,
  Settings,
  Home,
  Users,
  Webhook
} from 'lucide-react'

export type UserRole = 'SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DOCTOR'

export interface NavItem {
  title: string
  url: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  isActive?: boolean
  roles: UserRole[] // Roles que pueden ver este item
}

export interface NavGroup {
  title: string
  items: NavItem[]
  roles: UserRole[] // Roles que pueden ver este grupo
}

export const navigationConfig: NavGroup[] = [
  {
    title: 'Super Admin',
    roles: ['SUPER_ADMIN'],
    items: [
      {
        title: 'Panel Principal',
        url: '/dashboard/super-admin',
        icon: Home,
        roles: ['SUPER_ADMIN']
      },
      {
        title: 'Analytics',
        url: '/dashboard/super-admin/analytics',
        icon: BarChart3,
        roles: ['SUPER_ADMIN']
      },
      {
        title: 'Clínicas',
        url: '/dashboard/super-admin/organizations',
        icon: Building2,
        roles: ['SUPER_ADMIN']
      },
      {
        title: 'Doctores',
        url: '/dashboard/super-admin/doctors',
        icon: Stethoscope,
        roles: ['SUPER_ADMIN']
      },
      {
        title: 'Usuarios',
        url: '/dashboard/super-admin/users',
        icon: Users,
        roles: ['SUPER_ADMIN']
      },
      {
        title: 'Webhooks',
        url: '/dashboard/super-admin/webhook-config',
        icon: Webhook,
        roles: ['SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'Admin de Clínica',
    roles: ['CLINIC_ADMIN'],
    items: [
      {
        title: 'Panel Principal',
        url: '/dashboard/admin',
        icon: Home,
        roles: ['CLINIC_ADMIN']
      },
      {
        title: 'Gestión de Doctores',
        url: '/dashboard/admin/doctors',
        icon: Stethoscope,
        roles: ['CLINIC_ADMIN']
      },
      {
        title: 'Gestión de Citas',
        url: '/dashboard/admin/appointments',
        icon: Calendar,
        roles: ['CLINIC_ADMIN']
      },
      {
        title: 'Configuración',
        url: '/dashboard/admin/settings',
        icon: Settings,
        roles: ['CLINIC_ADMIN']
      },
      {
        title: 'Webhooks e IA',
        url: '/dashboard/admin/webhook-config',
        icon: Webhook,
        roles: ['CLINIC_ADMIN']
      }
    ]
  },
  {
    title: 'Doctor',
    roles: ['DOCTOR'],
    items: [
      {
        title: 'Panel Principal',
        url: '/dashboard/doctor',
        icon: Home,
        roles: ['DOCTOR']
      },
      {
        title: 'Mis Citas',
        url: '/dashboard/doctor/appointments',
        icon: Calendar,
        roles: ['DOCTOR']
      }
    ]
  }
]

// Función helper para filtrar navegación por rol
export function getNavigationForRole(role: UserRole | null): NavGroup[] {
  if (!role) return []

  return navigationConfig
    .filter(group => group.roles.includes(role))
    .map(group => ({
      ...group,
      items: group.items.filter(item => item.roles.includes(role))
    }))
    .filter(group => group.items.length > 0)
}