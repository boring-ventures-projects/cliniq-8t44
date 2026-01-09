import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, requireAuth, requireRole, requireOrganizationAccess } from '@/lib/auth/auth.utils'
import type { UserRole, ApiResponse } from '@/lib/types'

export function withAuth(handler: (req: NextRequest, user: any) => Promise<Response>) {
  return async (req: NextRequest): Promise<Response> => {
    try {
      const user = await requireAuth()
      return await handler(req, user)
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }
  }
}

export function withRole(allowedRoles: UserRole[]) {
  return function (handler: (req: NextRequest, user: any) => Promise<Response>) {
    return async (req: NextRequest): Promise<Response> => {
      try {
        const user = await requireRole(allowedRoles)
        return await handler(req, user)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Access denied'
        const status = message === 'Authentication required' ? 401 : 403

        return NextResponse.json(
          { success: false, error: message },
          { status }
        )
      }
    }
  }
}

export function withOrganizationAccess(getOrganizationId: (req: NextRequest) => string) {
  return function (handler: (req: NextRequest, user: any) => Promise<Response>) {
    return async (req: NextRequest): Promise<Response> => {
      try {
        const organizationId = getOrganizationId(req)
        const user = await requireOrganizationAccess(organizationId)
        return await handler(req, user)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Access denied'
        const status = message === 'Authentication required' ? 401 : 403

        return NextResponse.json(
          { success: false, error: message },
          { status }
        )
      }
    }
  }
}

export function apiErrorHandler(error: unknown): NextResponse<ApiResponse> {
  console.error('API Error:', error)

  if (error instanceof Error) {
    // Handle known errors
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    if (error.message.includes('Access denied') || error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 403 }
      )
    }

    if (error.message.includes('not found')) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 404 }
      )
    }

    // Handle email uniqueness constraint
    if (error.message.includes('already exists') || error.message.includes('Unique constraint failed')) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 409 } // Conflict
      )
    }

    // Validation errors
    if (error.message.includes('required') || error.message.includes('invalid')) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      )
    }
  }

  // Handle Prisma errors
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as { code: string, meta?: any }

    if (prismaError.code === 'P2002') {
      const target = prismaError.meta?.target?.[0] || 'field'
      return NextResponse.json(
        { success: false, error: `A record with this ${target} already exists` },
        { status: 409 }
      )
    }
  }

  // Generic server error
  return NextResponse.json(
    { success: false, error: 'Internal server error' },
    { status: 500 }
  )
}

export function validateRequest<T>(
  data: any,
  requiredFields: (keyof T)[]
): { isValid: boolean; errors: string[] } {
  const errors: string[] = []

  requiredFields.forEach(field => {
    if (!data[field]) {
      errors.push(`${String(field)} is required`)
    }
  })

  return {
    isValid: errors.length === 0,
    errors
  }
}