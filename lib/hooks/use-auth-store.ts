'use client'

import { useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useUserStore } from '@/lib/stores/user-store'
import { handleAuthError, isAuthError } from '@/lib/utils/auth-utils'
import type { AuthUser } from '@/lib/types'

export function useAuthStore() {
  const {
    user,
    isLoading,
    isAuthenticated,
    error,
    setUser,
    setLoading,
    setError,
    clearUser,
    updateUser,
    shouldRefresh,
    markFetched
  } = useUserStore()

  const fetchUser = useCallback(async () => {
    // Don't fetch if we have recent data
    if (user && !shouldRefresh()) {
      console.log('✅ Using cached user data')
      return user
    }

    console.log('🔄 Fetching user data from server')
    setLoading(true)

    try {
      const response = await fetch('/api/user/current', {
        credentials: 'include',
        cache: 'no-cache'
      })

      if (!response.ok) {
        if (response.status === 401) {
          console.log('❌ User not authenticated')
          clearUser()
          return null
        }
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()

      if (data.success && data.user) {
        console.log('✅ User data fetched successfully:', data.user.email)
        setUser(data.user)
        return data.user
      } else {
        console.log('❌ No user data in response')
        clearUser()
        return null
      }
    } catch (error) {
      console.error('❌ Error fetching user:', error)

      if (isAuthError(error)) {
        handleAuthError(error) // Don't await, let it run async
        setError('Sesión expirada, redirigiendo...')
        clearUser()
      } else {
        setError('Error al cargar el usuario')
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [user, shouldRefresh, setUser, setLoading, setError, clearUser])

  const signOut = useCallback(async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      clearUser()
      console.log('✅ User signed out')
    } catch (error) {
      console.error('❌ Error signing out:', error)
      clearUser() // Clear anyway
    }
  }, [clearUser])

  const refreshUser = useCallback(async () => {
    markFetched() // Reset the cache
    return await fetchUser()
  }, [fetchUser, markFetched])

  // Auto-fetch on mount if no user or cache expired
  useEffect(() => {
    if (!isAuthenticated || shouldRefresh()) {
      fetchUser()
    }
  }, [isAuthenticated, fetchUser, shouldRefresh])

  // Listen to auth state changes
  useEffect(() => {
    const supabase = createClient()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth state changed:', event)

      if (event === 'SIGNED_OUT' || !session) {
        clearUser()
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        await refreshUser()
      }
    })

    return () => subscription.unsubscribe()
  }, [clearUser, refreshUser])

  return {
    user,
    isLoading,
    isAuthenticated,
    error,
    fetchUser,
    refreshUser,
    signOut,
    updateUser
  }
}