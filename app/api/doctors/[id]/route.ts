import { NextRequest, NextResponse } from 'next/server'
import { doctorRepository } from '@/lib/repositories/doctor.repository'
import { withAuth, apiErrorHandler, validateRequest } from '@/lib/middleware/api-auth'
import { canManageDoctor } from '@/lib/auth/auth.utils'
import type { CreateDoctorRequest, ApiResponse, DoctorWithSchedules } from '@/lib/types'

// GET /api/doctors/[id] - Get doctor by ID
export const GET = withAuth(async (req: NextRequest, user) => {
  try {
    const { pathname } = new URL(req.url)
    const id = pathname.split('/')[3]

    const doctor = await doctorRepository.findById(id)

    if (!doctor) {
      return NextResponse.json({
        success: false,
        error: 'Doctor not found'
      } as ApiResponse, { status: 404 })
    }

    // Check access permissions
    if (!canManageDoctor(user, doctor)) {
      return NextResponse.json({
        success: false,
        error: 'Access denied'
      } as ApiResponse, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      data: doctor
    } as ApiResponse<DoctorWithSchedules>)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

// PUT /api/doctors/[id] - Update doctor
export const PUT = withAuth(async (req: NextRequest, user) => {
  try {
    const { pathname } = new URL(req.url)
    const id = pathname.split('/')[3]
    const body = await req.json()

    // Get existing doctor to check permissions
    const existingDoctor = await doctorRepository.findById(id)
    if (!existingDoctor) {
      return NextResponse.json({
        success: false,
        error: 'Doctor not found'
      } as ApiResponse, { status: 404 })
    }

    if (!canManageDoctor(user, existingDoctor)) {
      return NextResponse.json({
        success: false,
        error: 'Access denied'
      } as ApiResponse, { status: 403 })
    }

    const doctor = await doctorRepository.update(id, body)

    return NextResponse.json({
      success: true,
      data: doctor,
      message: 'Doctor updated successfully'
    } as ApiResponse<DoctorWithSchedules>)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

// PATCH /api/doctors/[id] - Partially update doctor
export const PATCH = withAuth(async (req: NextRequest, user) => {
  try {
    const { pathname } = new URL(req.url)
    const id = pathname.split('/')[3]
    const body = await req.json()

    // Get existing doctor to check permissions
    const existingDoctor = await doctorRepository.findById(id)
    if (!existingDoctor) {
      return NextResponse.json({
        success: false,
        error: 'Doctor not found'
      } as ApiResponse, { status: 404 })
    }

    if (!canManageDoctor(user, existingDoctor)) {
      return NextResponse.json({
        success: false,
        error: 'Access denied'
      } as ApiResponse, { status: 403 })
    }

    const doctor = await doctorRepository.update(id, body)

    return NextResponse.json({
      success: true,
      data: doctor,
      message: 'Doctor updated successfully'
    } as ApiResponse<DoctorWithSchedules>)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

// DELETE /api/doctors/[id] - Delete doctor
export const DELETE = withAuth(async (req: NextRequest, user) => {
  try {
    const { pathname } = new URL(req.url)
    const id = pathname.split('/')[3]

    // Get existing doctor to check permissions
    const existingDoctor = await doctorRepository.findById(id)
    if (!existingDoctor) {
      return NextResponse.json({
        success: false,
        error: 'Doctor not found'
      } as ApiResponse, { status: 404 })
    }

    // Only super admins and clinic admins can delete doctors
    if (user.role === 'DOCTOR' || !canManageDoctor(user, existingDoctor)) {
      return NextResponse.json({
        success: false,
        error: 'Access denied'
      } as ApiResponse, { status: 403 })
    }

    const success = await doctorRepository.delete(id)

    if (!success) {
      return NextResponse.json({
        success: false,
        error: 'Failed to delete doctor'
      } as ApiResponse, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Doctor deleted successfully'
    } as ApiResponse)
  } catch (error) {
    return apiErrorHandler(error)
  }
})