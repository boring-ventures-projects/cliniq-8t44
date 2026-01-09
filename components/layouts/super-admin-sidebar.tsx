'use client';

import { cn } from '@/lib/utils';
import { AuthUser } from '@/lib/auth/auth-service';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  Users,
  Calendar,
  BarChart3,
  Settings,
  LogOut,
  Stethoscope,
  UserPlus,
  MessageSquare,
} from 'lucide-react';

interface SuperAdminSidebarProps {
  user: AuthUser;
}

export function SuperAdminSidebar({ user }: SuperAdminSidebarProps) {
  const pathname = usePathname();

  const navigation = [
    { name: 'Dashboard', href: '/super-admin', icon: BarChart3 },
    { name: 'Organizaciones', href: '/super-admin/organizations', icon: Building2 },
    { name: 'Usuarios', href: '/super-admin/users', icon: Users },
    { name: 'Doctores', href: '/super-admin/doctors', icon: Stethoscope },
    { name: 'Pacientes', href: '/super-admin/patients', icon: UserPlus },
    { name: 'Citas', href: '/super-admin/appointments', icon: Calendar },
    { name: 'Chatbot', href: '/super-admin/chatbot', icon: MessageSquare },
    { name: 'Configuración', href: '/super-admin/settings', icon: Settings },
  ];

  return (
    <div className="flex h-full w-64 flex-col bg-gray-900">
      <div className="flex h-16 items-center justify-center border-b border-gray-800">
        <h2 className="text-xl font-semibold text-white">Super Admin</h2>
      </div>

      <nav className="flex-1 space-y-1 px-2 py-4">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              )}
            >
              <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-800 p-4">
        <div className="flex items-center">
          <div className="flex-1">
            <p className="text-sm font-medium text-white">{user.name || user.email}</p>
            <p className="text-xs text-gray-400">Super Administrator</p>
          </div>
          <button className="ml-3 text-gray-400 hover:text-white">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}