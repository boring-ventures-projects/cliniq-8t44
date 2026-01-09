'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { handleAuthError, isAuthError } from '@/lib/utils/auth-utils'
import type { AuthUser } from '@/lib/types'
import { useEffect } from 'react'

async function fetchCurrentUser(): Promise<AuthUser | null> {
  const supabase = createClient()

  // Get the current user from Supabase Auth
  const { data: { user: supabaseUser }, error: authError } = await supabase.auth.getUser()

  if (authError || !supabaseUser) {
    console.log('❌ Auth error or no user:', authError?.message)
    return null
  }

  console.log('✅ Supabase user found:', supabaseUser.email)

  // Fetch user details from our database
  const response = await fetch('/api/user/current', {
    headers: {
      'Cache-Control': 'no-cache'
    }
  })

  if (!response.ok) {
    if (response.status === 401) {
      console.log('🚪 401 - User not authenticated')
      // Clear session and redirect
      await supabase.auth.signOut()
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login'
      }
      return null
    }
    throw new Error(`Failed to fetch user details: ${response.status}`)
  }

  const user = await response.json()
  return user
}

export function useCurrentUser() {
  const queryClient = useQueryClient()

  const {
    data: user,
    error,
    isLoading: loading,
    isError,
    refetch
  } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    retry: (failureCount, error) => {
      // Don't retry on 401 errors or network errors
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('fetch')) {
          return false
        }
      }
      return failureCount < 1 // Reduce retries
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false, // Disable auto refetch on network reconnect
    networkMode: 'online', // Only run when online
  })

  // Set up auth state listener
  useEffect(() => {
    const supabase = createClient()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 Auth state change:', event, session ? 'has session' : 'no session')

        if (event === 'SIGNED_OUT') {
          console.log('🚪 User signed out, clearing cache')
          queryClient.setQueryData(['currentUser'], null)
        } else if (event === 'SIGNED_IN' && session) {
          console.log('✅ User signed in, invalidating cache')
          // Invalidate and refetch user data
          queryClient.invalidateQueries({ queryKey: ['currentUser'] })
        } else if (event === 'TOKEN_REFRESHED') {
          // Optionally refresh user data on token refresh
          console.log('🔄 Token refreshed, invalidating cache')
          queryClient.invalidateQueries({ queryKey: ['currentUser'] })
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [queryClient])

  // Handle auth errors
  useEffect(() => {
    if (isError && error) {
      console.error('🚨 Error in useCurrentUser:', error)
      if (isAuthError(error)) {
        handleAuthError(error)
      }
    }
  }, [isError, error])

  return {
    user: user || null,
    loading,
    error: error?.message || null,
    refetch,
    isAuthenticated: !!user,
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
    isClinicAdmin: user?.role === 'CLINIC_ADMIN',
    isDoctor: user?.role === 'DOCTOR',
    // Utility functions
    invalidateUser: () => queryClient.invalidateQueries({ queryKey: ['currentUser'] }),
    clearUser: () => queryClient.setQueryData(['currentUser'], null),
  }
}