'use client'

/**
 * @deprecated Este hook está deprecado. Usa useCurrentUser de '@/lib/hooks/use-current-user-query' en su lugar.
 * Este hook usa useState local mientras que el nuevo usa React Query para mejor gestión de cache.
 */

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { handleAuthError, isAuthError } from '@/lib/utils/auth-utils'
import type { AuthUser } from '@/lib/types'

// Global state to prevent unnecessary requests
let globalUser: AuthUser | null = null
let globalError: string | null = null
let globalLoading = false
let lastFetchTime = 0
const CACHE_TIME = 30000 // 30 seconds

export function useCurrentUser() {
  console.warn('⚠️ DEPRECADO: Usa useCurrentUser de @/lib/hooks/use-current-user-query en su lugar')
  console.log('🚀 useCurrentUser hook initialized')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  const fetchUser = async () => {
    // Check if we have recent cached data
    const now = Date.now()
    if (globalUser && (now - lastFetchTime) < CACHE_TIME) {
      console.log('✅ Using global cached user data')
      setUser(globalUser)
      setError(null)
      setLoading(false)
      return
    }

    // Prevent multiple simultaneous fetches
    if (globalLoading) {
      console.log('⏳ Another instance is fetching, waiting...')
      // Wait for global state to update
      const checkGlobalState = () => {
        if (!globalLoading) {
          setUser(globalUser)
          setError(globalError)
          setLoading(false)
        } else {
          setTimeout(checkGlobalState, 100)
        }
      }
      checkGlobalState()
      return
    }

    let timeoutId: NodeJS.Timeout | null = null

    try {
      globalLoading = true
      setLoading(true)
      const supabase = createClient()

      console.log('🔄 useCurrentUser: Starting fetchUser')

      // Get the current user first to use as cache key
      const { data: { user: supabaseUser }, error: authError } = await supabase.auth.getUser()

      if (authError || !supabaseUser) {
        console.log('❌ Auth error or no user:', authError?.message)
        setUser(null)
        setError(authError?.message || 'Not authenticated')
        return
      }

      console.log('✅ Supabase user found:', supabaseUser.email)

      // Skip individual user cache for now - using global cache instead

      console.log('🔄 Fetching user details from API...')

      // Add timeout to prevent infinite loading
      timeoutId = setTimeout(() => {
        console.log('⏱️ API fetch timeout')
        setError('Request timeout')
      }, 15000) // 15 seconds timeout

      // Fetch user details from our database
      const response = await fetch('/api/user/current', {
        headers: {
          'Cache-Control': 'no-cache'
        }
      })

      if (!response.ok) {
        console.log('❌ API response not OK:', response.status)
        if (response.status === 401) {
          console.log('🚪 401 - Redirecting to login')
          // Unauthorized, clear session and redirect
          await supabase.auth.signOut()
          window.location.href = '/auth/login'
          return
        }
        throw new Error(`Failed to fetch user details: ${response.status}`)
      }

      const result = await response.json()

      // Clear timeout since we got a response
      if (timeoutId) clearTimeout(timeoutId)

      // Update global cache
      globalUser = result
      globalError = null
      lastFetchTime = Date.now()

      setUser(result)
      setError(null)
    } catch (err) {
      console.error('Error fetching user:', err)

      // Make sure to clear timeout in error case too
      if (timeoutId) clearTimeout(timeoutId)

      // Handle auth errors in catch block as well
      if (isAuthError(err)) {
        await handleAuthError(err)
        return
      }

      setError(err instanceof Error ? err.message : 'Failed to fetch user')
      setUser(null)
    } finally {
      setLoading(false)
      globalLoading = false
      if (timeoutId) clearTimeout(timeoutId)
    }
  }

  // Effect to handle mounting
  useEffect(() => {
    console.log('🎯 First useEffect - setting mounted to true')
    setMounted(true)
  }, [])

  // Effect to handle user fetching - only runs after component is mounted
  useEffect(() => {
    if (!mounted) {
      console.log('⏳ Component not mounted yet, skipping fetchUser')
      return
    }

    console.log('📍 useEffect triggered in useCurrentUser (mounted)')

    try {
      fetchUser().catch(error => {
        console.error('🚨 Error in fetchUser from useEffect:', error)
        setLoading(false)
        setError('Failed to load user')
      })
    } catch (syncError) {
      console.error('🚨 Sync error in useEffect:', syncError)
      setLoading(false)
      setError('Failed to initialize user loading')
    }

    // Listen for auth changes
    try {
      const supabase = createClient()
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('🔄 Auth state change:', event, session ? 'has session' : 'no session')

          if (event === 'SIGNED_OUT') {
            console.log('🚪 User signed out, clearing state')
            setUser(null)
            setLoading(false)
            setError(null)
            // Clear global cache
            globalUser = null
            globalError = null
            lastFetchTime = 0
          }
          // Only refetch on initial sign in, not on every token refresh
          else if (event === 'SIGNED_IN' && session && !user) {
            console.log('✅ User signed in, fetching user data')
            setTimeout(() => {
              fetchUser().catch(error => {
                console.error('🚨 Error in fetchUser from auth state change:', error)
              })
            }, 100) // Small delay to avoid race conditions
          }
        }
      )

      return () => subscription.unsubscribe()
    } catch (subscriptionError) {
      console.error('🚨 Error setting up auth state subscription:', subscriptionError)
      setLoading(false)
      setError('Failed to setup auth monitoring')
    }
  }, [mounted])

  return {
    user,
    loading,
    error,
    refetch: fetchUser,
    isAuthenticated: !!user,
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
    isClinicAdmin: user?.role === 'CLINIC_ADMIN',
    isDoctor: user?.role === 'DOCTOR'
  }
}