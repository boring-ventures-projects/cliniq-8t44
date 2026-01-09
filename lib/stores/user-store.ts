import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { AuthUser } from '@/lib/types'

interface UserState {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  lastFetch: number
  error: string | null

  // Actions
  setUser: (user: AuthUser | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearUser: () => void
  updateUser: (updates: Partial<AuthUser>) => void
  shouldRefresh: () => boolean
  markFetched: () => void
}

const CACHE_TIME = 5 * 60 * 1000 // 5 minutes cache

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      lastFetch: 0,
      error: null,

      setUser: (user) => set({
        user,
        isAuthenticated: !!user,
        error: null,
        lastFetch: Date.now()
      }),

      setLoading: (isLoading) => set({ isLoading }),

      setError: (error) => set({ error, isLoading: false }),

      clearUser: () => set({
        user: null,
        isAuthenticated: false,
        error: null,
        lastFetch: 0,
        isLoading: false
      }),

      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null
      })),

      shouldRefresh: () => {
        const { lastFetch } = get()
        return Date.now() - lastFetch > CACHE_TIME
      },

      markFetched: () => set({ lastFetch: Date.now() })
    }),
    {
      name: 'user-store',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        lastFetch: state.lastFetch
      }),
    }
  )
)

// Selectors for better performance
export const useUser = () => useUserStore(state => state.user)
export const useIsAuthenticated = () => useUserStore(state => state.isAuthenticated)
export const useUserLoading = () => useUserStore(state => state.isLoading)
export const useUserError = () => useUserStore(state => state.error)