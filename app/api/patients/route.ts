import { NextRequest, NextResponse } from 'next/server'
import { patientRepository } from '@/lib/repositories/patient.repository'
import { withAuth, apiErrorHandler, validateRequest } from '@/lib/middleware/api-auth'
import { canAccessOrganization } from '@/lib/auth/auth.utils'
import type { CreatePatientRequest, ApiResponse, PaginatedResponse, PatientWithAppointments } from '@/lib/types'

export const GET = withAuth(async (req: NextRequest, user) => {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || undefined
    const organizationId = searchParams.get('organizationId')

    // Apply organization access control
    let targetOrgId = organizationId

    if (user.role !== 'SUPER_ADMIN') {
      if (!user.organizationId) {
        return NextResponse.json({
          success: false,
          error: 'No organization assigned'
        } as ApiResponse, { status: 403 })
      }

      if (organizationId && organizationId !== user.organizationId) {
        return NextResponse.json({
          success: false,
          error: 'Access denied to this organization'
        } as ApiResponse, { status: 403 })
      }

      targetOrgId = user.organizationId
    }

    if (!targetOrgId) {
      return NextResponse.json({
        success: false,
        error: 'Organization ID required'
      } as ApiResponse, { status: 400 })
    }

    const result = await patientRepository.findByOrganization(targetOrgId, {
      page,
      limit,
      search
    })

    return NextResponse.json({
      success: true,
      data: result
    } as ApiResponse<PaginatedResponse<PatientWithAppointments>>)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

export const POST = withAuth(async (req: NextRequest, user) => {
  try {
    const body = await req.json()

    const validation = validateRequest<CreatePatientRequest>(body, [
      'name',
      'phone',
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

    // Check if patient with this phone already exists
    const existingPatient = await patientRepository.findByPhone(body.phone)
    if (existingPatient) {
      return NextResponse.json({
        success: false,
        error: 'Patient with this phone number already exists'
      } as ApiResponse, { status: 409 })
    }

    const patient = await patientRepository.create(body)

    return NextResponse.json({
      success: true,
      data: patient,
      message: 'Patient created successfully'
    } as ApiResponse<PatientWithAppointments>, { status: 201 })
  } catch (error) {
    return apiErrorHandler(error)
  }
})