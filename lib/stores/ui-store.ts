import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  mobileMenuOpen: boolean
  notificationOpen: boolean
  theme: 'light' | 'dark' | 'system'

  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toggleMobileMenu: () => void
  setMobileMenuOpen: (open: boolean) => void
  toggleNotification: () => void
  setNotificationOpen: (open: boolean) => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  mobileMenuOpen: false,
  notificationOpen: false,
  theme: 'system',

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open) =>
    set({ sidebarOpen: open }),

  toggleMobileMenu: () =>
    set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

  setMobileMenuOpen: (open) =>
    set({ mobileMenuOpen: open }),

  toggleNotification: () =>
    set((state) => ({ notificationOpen: !state.notificationOpen })),

  setNotificationOpen: (open) =>
    set({ notificationOpen: open }),

  setTheme: (theme) =>
    set({ theme }),
}))