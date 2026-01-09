'use client'

import * as React from 'react'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  LogOut,
  User,
  ChevronsUpDown,
  MessageCircle
} from 'lucide-react'
import { ClinicChat } from '@/components/chat/clinic-chat'
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from '@/components/ui/dialog'

import { navigationConfig } from '@/lib/navigation'
import { createClient } from '@/lib/supabase/client'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { filterNavigationByRole } from '@/lib/permissions'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [chatOpen, setChatOpen] = useState(false)
  const [copiedOpen, setCopiedOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { user: currentUser, loading } = useCurrentUser()
  const [isMounted, setIsMounted] = useState(false);
    
  useEffect(() => {
    setIsMounted(true);
  }, [])

  // Filtrar navegación según el rol del usuario
  const filteredNavigation = React.useMemo(() => {
    return filterNavigationByRole(navigationConfig, currentUser?.role || null)
  }, [currentUser?.role])

  // Debug: Log para verificar si el chat debería mostrarse
  useEffect(() => {
    if (currentUser) {
      console.log('🔍 AppSidebar - User data:', {
        role: currentUser.role,
        organizationId: currentUser.organizationId,
        shouldShowChat: !!currentUser.organizationId
      })
    }
  }, [currentUser])

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      router.push('/auth/login')
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  }

  return (
    <Sidebar collapsible="icon" {...props} className="relative z-50 bg-sidebar border-r border-sidebar-border shadow-lg">
      <SidebarHeader className="relative z-51">
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="m8 6 4-4 4 4" />
              <path d="M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22" />
              <path d="M12 12.3a4 4 0 0 0 1.172 2.872L20 22" />
            </svg>
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Clinic AI</span>
            <span className="truncate text-xs">Sistema de Gestión</span>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent >
        {/* Botón de chat para usuarios autenticados y con clínica */}
        {currentUser?.organizationId && (
          <div className="px-2 pb-2 flex flex-col gap-2">
            <Dialog open={chatOpen} onOpenChange={setChatOpen}>
              <DialogTrigger asChild>
                <SidebarMenuButton className="w-full flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg px-3 py-2">
                  <MessageCircle className="size-4" />
                  <span>Chat de Clínica</span>
                </SidebarMenuButton>
              </DialogTrigger>
              <DialogContent className="max-w-lg p-0 overflow-hidden">
                <DialogTitle className="sr-only">Chat de Clínica</DialogTitle>
                <div className="h-[500px] w-full">
                  <ClinicChat clinicId={currentUser.organizationId} userId={currentUser.id} />
                </div>
              </DialogContent>
            </Dialog>
            <>
              <button
                className="w-full flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-800 rounded-lg px-3 py-2 text-sm font-medium transition"
                onClick={() => {
                  const url = `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/public-chat/${currentUser.organizationId}`;
                  navigator.clipboard.writeText(url);
                  setCopiedOpen(true);
                }}
              >
                <MessageCircle className="size-4" />
                Compartir chat público
              </button>
              <Dialog open={copiedOpen} onOpenChange={setCopiedOpen}>
                <DialogContent className="max-w-xs text-center flex flex-col items-center gap-2 py-8">
                  <DialogTitle asChild>
                    <span className="text-green-600 font-bold text-lg flex items-center gap-2 justify-center">
                      <svg xmlns='http://www.w3.org/2000/svg' className='inline-block' width='24' height='24' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M5 13l4 4L19 7' /></svg>
                      ¡Enlace copiado!
                    </span>
                  </DialogTitle>
                  <span className="text-xs text-muted-foreground block mt-2 mb-4">El enlace público del chat ha sido copiado. Los pacientes pueden acceder sin necesidad de registro.</span>
                  <button
                    className="px-4 py-1 rounded bg-primary text-white text-sm hover:bg-primary/90 transition"
                    onClick={() => setCopiedOpen(false)}
                  >Cerrar</button>
                </DialogContent>
              </Dialog>
            </>
          </div>
        )}
        {filteredNavigation.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  // Check if current path matches exactly or starts with the item URL
                  const isActive = pathname === item.url ||
                    (item.url !== '/dashboard' && pathname.startsWith(item.url + '/'))
                  const Icon = item.icon

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.title}
                      >
                        <Link href={item.url}>
                          <Icon className="size-4" />
                          <span>{item.title}</span>
                          {item.badge && (
                            <span className="ml-auto inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-800">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      
      <SidebarFooter className="relative z-51">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarFallback className="rounded-lg bg-blue-500 text-white">
                      {!isMounted || loading ? 'U' : (currentUser?.name?.charAt(0).toUpperCase() || 'U')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {!isMounted || loading ? 'Usuario' : (currentUser?.name || 'Usuario')}
                    </span>
                    <span className="truncate text-xs">
                      {!isMounted || loading ? '' : currentUser?.email}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg relative z-[60] bg-popover shadow-xl border"
                side="bottom"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuItem className="gap-2">
                  <User className="size-4" />
                  <span>Perfil</span>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="gap-2 text-red-600 focus:text-red-600"
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" />
                  <span>Cerrar sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}