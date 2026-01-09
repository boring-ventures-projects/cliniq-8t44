import { createClient } from '@/lib/supabase/client'

export async function clearUserSession() {
  console.log('🧹 Clearing user session...')

  try {
    const supabase = createClient()

    // Clear Supabase session
    await supabase.auth.signOut()

    // Clear localStorage
    localStorage.clear()

    // Clear sessionStorage
    sessionStorage.clear()

    // Clear all cookies
    document.cookie.split(";").forEach((c) => {
      const eqPos = c.indexOf("=")
      const name = eqPos > -1 ? c.substr(0, eqPos).trim() : c.trim()
      // Clear for current path and domain
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`
      // Also try clearing for parent domain
      if (window.location.hostname.includes('.')) {
        const parentDomain = window.location.hostname.split('.').slice(1).join('.')
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${parentDomain}`
      }
    })

    console.log('✅ Session cleared successfully')
  } catch (error) {
    console.error('❌ Error clearing session:', error)
  }
}

export function isAuthError(error: any): boolean {
  if (!error) return false

  const message = error.message || error.toString()

  return message.includes('Refresh Token Not Found') ||
         message.includes('Invalid Refresh Token') ||
         message.includes('refresh_token_not_found') ||
         message.includes('AuthApiError') ||
         message.includes('Token expired') ||
         message.includes('Invalid token') ||
         message.includes('Session expired')
}