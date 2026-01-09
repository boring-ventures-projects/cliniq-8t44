import { NextRequest, NextResponse } from 'next/server'
import { doctorRepository } from '@/lib/repositories/doctor.repository'
import { withAuth, apiErrorHandler, validateRequest } from '@/lib/middleware/api-auth'
import { canAccessOrganization } from '@/lib/auth/auth.utils'
import type { CreateDoctorRequest, ApiResponse, PaginatedResponse, DoctorWithSchedules } from '@/lib/types'

export const GET = withAuth(async (req: NextRequest, user) => {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || undefined
    const specialization = searchParams.get('specialization') || undefined
    const organizationId = searchParams.get('organizationId')

    // Super admins can access all doctors, others only their organization
    if (user.role !== 'SUPER_ADMIN') {
      if (!user.organizationId) {
        // User doesn't have an organization yet, return empty list
        return NextResponse.json({
          success: true,
          data: {
            data: [],
            pagination: { page: 1, limit, total: 0, totalPages: 0 }
          }
        } as ApiResponse<PaginatedResponse<DoctorWithSchedules>>)
      }

      if (organizationId && organizationId !== user.organizationId) {
        return NextResponse.json({
          success: false,
          error: 'Access denied to this organization'
        } as ApiResponse, { status: 403 })
      }
    }

    const targetOrgId = organizationId || user.organizationId

    if (!targetOrgId) {
      return NextResponse.json({
        success: false,
        error: 'Organization ID required'
      } as ApiResponse, { status: 400 })
    }

    const result = await doctorRepository.findByOrganization(targetOrgId, {
      page,
      limit,
      search,
      specialization
    })

    return NextResponse.json({
      success: true,
      data: result
    } as ApiResponse<PaginatedResponse<DoctorWithSchedules>>)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

export const POST = withAuth(async (req: NextRequest, user) => {
  try {
    const body = await req.json()

    const validation = validateRequest<CreateDoctorRequest>(body, [
      'name',
      'specialization',
      'organizationId'
    ])

    if (!validation.isValid) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        message: validation.errors.join(', ')
      } as ApiResponse, { status: 400 })
    }

    // Check organization access
    if (!canAccessOrganization(user, body.organizationId)) {
      return NextResponse.json({
        success: false,
        error: 'Access denied to this organization'
      } as ApiResponse, { status: 403 })
    }

    const doctor = await doctorRepository.create(body)

    return NextResponse.json({
      success: true,
      data: doctor,
      message: 'Doctor created successfully'
    } as ApiResponse<DoctorWithSchedules>, { status: 201 })
  } catch (error) {
    return apiErrorHandler(error)
  }
})