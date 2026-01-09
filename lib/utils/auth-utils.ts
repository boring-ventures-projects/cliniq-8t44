import { createClient } from '@/lib/supabase/client'

export async function clearAuthSession() {
  try {
    const supabase = createClient()

    // Sign out from Supabase
    await supabase.auth.signOut()

    // Clear localStorage
    if (typeof window !== 'undefined') {
      // Clear Supabase related items
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('sb-') || key.includes('supabase')) {
          localStorage.removeItem(key)
        }
      })

      // Clear sessionStorage
      Object.keys(sessionStorage).forEach(key => {
        if (key.startsWith('sb-') || key.includes('supabase')) {
          sessionStorage.removeItem(key)
        }
      })
    }

    console.log('Auth session cleared successfully')
  } catch (error) {
    console.error('Error clearing auth session:', error)
  }
}

export function isAuthError(error: any): boolean {
  if (!error) return false

  const message = error.message || error.toString()

  return (
    message.includes('Refresh Token Not Found') ||
    message.includes('Invalid Refresh Token') ||
    message.includes('refresh_token_not_found') ||
    message.includes('JWT expired') ||
    message.includes('invalid_grant')
  )
}

export async function handleAuthError(error: any) {
  if (isAuthError(error)) {
    console.log('Auth error detected, clearing session and redirecting...')
    await clearAuthSession()

    // Redirect to login
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login'
    }
  }
}