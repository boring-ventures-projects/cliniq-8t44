"use client"

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { clearUserSession, isAuthError } from '@/lib/utils/session-utils'

export function AuthErrorHandler() {
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()

    // Listen for auth errors
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id || 'no user')

        // Handle token refresh failures and sign out events
        if (event === 'TOKEN_REFRESHED' && !session) {
          console.log('Token refresh failed, signing out...')
          await supabase.auth.signOut()
          router.push('/auth/login?message=Session expired. Please log in again.')
        }

        if (event === 'SIGNED_OUT') {
          console.log('User signed out, redirecting to login...')
          router.push('/auth/login')
        }
      }
    )

    // Handle global auth errors
    const handleGlobalAuthError = async (error: any) => {
      console.log('🔍 Checking global auth error:', error?.message)

      if (isAuthError(error)) {
        console.log('🚨 Auth error detected, clearing session...')

        await clearUserSession()
        router.push('/auth/login?message=Session expired. Please log in again.')
      }
    }

    // Add global error listeners
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isAuthError(event.reason)) {
        console.log('🚫 Preventing auth error from propagating')
        event.preventDefault() // Prevent the error from being logged
        handleGlobalAuthError(event.reason)
      }
    }

    const handleError = (event: ErrorEvent) => {
      if (isAuthError(event.error)) {
        console.log('🚫 Preventing auth error from propagating')
        event.preventDefault()
        handleGlobalAuthError(event.error)
      }
    }

    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    window.addEventListener('error', handleError)

    return () => {
      subscription.unsubscribe()
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      window.removeEventListener('error', handleError)
    }
  }, [router])

  return null // This component doesn't render anything
}