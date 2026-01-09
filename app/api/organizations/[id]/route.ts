import { NextRequest, NextResponse } from 'next/server'
import { organizationRepository } from '@/lib/repositories/organization.repository'
import { withRole, withOrganizationAccess, apiErrorHandler, validateRequest } from '@/lib/middleware/api-auth'
import type { UpdateOrganizationRequest, ApiResponse, OrganizationWithDetails } from '@/lib/types'

// GET /api/organizations/[id] - Get organization by ID
export const GET = withOrganizationAccess((req) => {
  const { pathname } = new URL(req.url)
  return pathname.split('/')[3] // Extract ID from path
})(async (req: NextRequest) => {
  try {
    const { pathname } = new URL(req.url)
    const id = pathname.split('/')[3]

    const organization = await organizationRepository.findById(id)

    if (!organization) {
      return NextResponse.json({
        success: false,
        error: 'Organization not found'
      } as ApiResponse, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: organization
    } as ApiResponse<OrganizationWithDetails>)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

// PUT /api/organizations/[id] - Update organization
export const PUT = withRole(['SUPER_ADMIN', 'CLINIC_ADMIN'])(async (req: NextRequest) => {
  try {
    const { pathname } = new URL(req.url)
    const id = pathname.split('/')[3]
    const body = await req.json()

    const validation = validateRequest<UpdateOrganizationRequest>(body, [])

    if (!validation.isValid) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        message: validation.errors.join(', ')
      } as ApiResponse, { status: 400 })
    }

    const organization = await organizationRepository.update(id, body)

    return NextResponse.json({
      success: true,
      data: organization,
      message: 'Organization updated successfully'
    } as ApiResponse<OrganizationWithDetails>)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

// DELETE /api/organizations/[id] - Delete organization (Super Admin only)
export const DELETE = withRole(['SUPER_ADMIN'])(async (req: NextRequest) => {
  try {
    const { pathname } = new URL(req.url)
    const id = pathname.split('/')[3]

    const success = await organizationRepository.delete(id)

    if (!success) {
      return NextResponse.json({
        success: false,
        error: 'Failed to delete organization'
      } as ApiResponse, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Organization deleted successfully'
    } as ApiResponse)
  } catch (error) {
    return apiErrorHandler(error)
  }
})