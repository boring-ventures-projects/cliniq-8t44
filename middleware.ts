import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/middleware'

// Public routes that don't require authentication
const publicPaths = ['/', '/auth', '/api/auth', '/setup']

// Routes that require specific roles
const roleBasedRoutes = [
  { pattern: '/dashboard/super-admin', requiredRole: 'SUPER_ADMIN' },
  { pattern: '/dashboard/admin', requiredRole: 'CLINIC_ADMIN' },
  { pattern: '/dashboard/doctor', requiredRole: 'DOCTOR' },
  { pattern: '/clinic', requiredRole: 'CLINIC_ADMIN' },
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const { supabase, response } = createClient(request)

  console.log('🔍 Middleware checking path:', pathname)

  // Check if it's a public route
  const isPublicRoute = publicPaths.some(path =>
    pathname === path || pathname.startsWith(`${path}/`)
  )

  // Let API routes handle their own authentication, except setup routes
  if (pathname.startsWith('/api/') &&
      !pathname.startsWith('/api/auth/') &&
      !pathname.startsWith('/api/admin/setup-superadmin')) {
    console.log('✅ API route, letting it handle its own auth')
    return response
  }

  if (isPublicRoute) {
    console.log('✅ Public route, allowing access')
    return response
  }

  // Check authentication
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    console.log('❌ No authenticated user, redirecting to login')
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    url.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(url)
  }

  console.log('✅ User authenticated:', user.email)

  // If authenticated user tries to access auth pages, redirect to appropriate dashboard
  if (pathname.includes('/auth/')) {
    // We'll redirect to dashboard and let the client-side handle role-based routing
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // For role-based routes, add a header with the required role
  // The actual role validation will happen in the page components
  const roleRoute = roleBasedRoutes.find(route =>
    pathname.startsWith(route.pattern)
  )

  if (roleRoute) {
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-required-role', roleRoute.requiredRole)
    requestHeaders.set('x-user-id', user.id)

    return NextResponse.next({
      request: {
        headers: requestHeaders
      }
    })
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}