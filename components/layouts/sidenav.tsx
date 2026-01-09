'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useRolePermissions } from '@/lib/hooks/use-role-permissions'
import { getNavigationForRole } from '@/lib/navigation'
import {
  Menu,
  X,
  LogOut
} from 'lucide-react'

export default function Sidenav() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()
  const { role, user, loading } = useRolePermissions()

  // Obtener navegación filtrada por rol
  const navigationSections = getNavigationForRole(role)

  if (loading) {
    return (
      <div className={cn(
        'flex flex-col h-screen bg-white border-r border-gray-200',
        isCollapsed ? 'w-16' : 'w-64'
      )}>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn(
      'flex flex-col h-screen bg-white border-r border-gray-200 transition-all duration-300',
      isCollapsed ? 'w-16' : 'w-64'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!isCollapsed && (
          <h1 className="text-xl font-bold text-gray-900">Clinic AI</h1>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          {isCollapsed ? (
            <Menu className="h-5 w-5 text-gray-600" />
          ) : (
            <X className="h-5 w-5 text-gray-600" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {navigationSections.map((section) => (
          <div key={section.title}>
            {!isCollapsed && (
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {section.title}
              </h2>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const isActive = pathname === item.url
                const Icon = item.icon

                return (
                  <li key={item.url}>
                    <Link
                      href={item.url}
                      className={cn(
                        'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors group',
                        isActive
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-5 w-5 flex-shrink-0',
                          isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500',
                          !isCollapsed && 'mr-3'
                        )}
                      />
                      {!isCollapsed && (
                        <>
                          <span className="truncate">{item.title}</span>
                          {item.badge && (
                            <span className="ml-auto inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        {!isCollapsed ? (
          <div className="space-y-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700">
                  {user?.name || 'Usuario'}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.email || 'usuario@clinic.ai'}
                </p>
                {role && (
                  <p className="text-xs text-blue-600 font-medium">
                    {role === 'SUPER_ADMIN' ? 'Super Admin' :
                     role === 'CLINIC_ADMIN' ? 'Admin Clínica' :
                     'Doctor'}
                  </p>
                )}
              </div>
            </div>
            <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-red-50 hover:text-red-700 transition-colors group">
              <LogOut className="h-4 w-4 mr-3 text-gray-400 group-hover:text-red-500" />
              Cerrar sesión
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mx-auto">
              <span className="text-white text-sm font-medium">
                {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <button
              className="w-8 h-8 mx-auto flex items-center justify-center rounded-lg hover:bg-red-50 transition-colors group"
              title="Cerrar sesión"
            >
              <LogOut className="h-4 w-4 text-gray-400 group-hover:text-red-500" />
            </button>
          </div>
        )}
      </div>
    </div>

  )
}o