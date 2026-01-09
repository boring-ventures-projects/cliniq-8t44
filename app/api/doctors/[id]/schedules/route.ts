import { NextRequest, NextResponse } from 'next/server'
import { doctorRepository } from '@/lib/repositories/doctor.repository'
import { withAuth, apiErrorHandler, validateRequest } from '@/lib/middleware/api-auth'
import { canManageDoctor } from '@/lib/auth/auth.utils'
import type { ApiResponse } from '@/lib/types'

interface CreateScheduleRequest {
  dayOfWeek: number
  startTime: string
  endTime: string
}

// GET /api/doctors/[id]/schedules - Get doctor schedules
export const GET = withAuth(async (req: NextRequest, user) => {
  try {
    const { pathname } = new URL(req.url)
    const doctorId = pathname.split('/')[3]

    const doctor = await doctorRepository.findById(doctorId)

    if (!doctor) {
      return NextResponse.json({
        success: false,
        error: 'Doctor not found'
      } as ApiResponse, { status: 404 })
    }

    if (!canManageDoctor(user, doctor)) {
      return NextResponse.json({
        success: false,
        error: 'Access denied'
      } as ApiResponse, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      data: doctor.schedules
    } as ApiResponse)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

// POST /api/doctors/[id]/schedules - Create doctor schedule
export const POST = withAuth(async (req: NextRequest, user) => {
  try {
    const { pathname } = new URL(req.url)
    const doctorId = pathname.split('/')[3]
    const body = await req.json()

    const validation = validateRequest<CreateScheduleRequest>(body, [
      'dayOfWeek',
      'startTime',
      'endTime'
    ])

    if (!validation.isValid) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        message: validation.errors.join(', ')
      } as ApiResponse, { status: 400 })
    }

    // Validate day of week (0-6)
    if (body.dayOfWeek < 0 || body.dayOfWeek > 6) {
      return NextResponse.json({
        success: false,
        error: 'Day of week must be between 0 (Sunday) and 6 (Saturday)'
      } as ApiResponse, { status: 400 })
    }

    // Validate time format (HH:MM)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    if (!timeRegex.test(body.startTime) || !timeRegex.test(body.endTime)) {
      return NextResponse.json({
        success: false,
        error: 'Time must be in HH:MM format'
      } as ApiResponse, { status: 400 })
    }

    const doctor = await doctorRepository.findById(doctorId)
    if (!doctor) {
      return NextResponse.json({
        success: false,
        error: 'Doctor not found'
      } as ApiResponse, { status: 404 })
    }

    if (!canManageDoctor(user, doctor)) {
      return NextResponse.json({
        success: false,
        error: 'Access denied'
      } as ApiResponse, { status: 403 })
    }

    const updatedDoctor = await doctorRepository.createSchedule(doctorId, {
      dayOfWeek: body.dayOfWeek,
      startTime: body.startTime,
      endTime: body.endTime
    })

    return NextResponse.json({
      success: true,
      data: updatedDoctor.schedules,
      message: 'Schedule created successfully'
    } as ApiResponse, { status: 201 })
  } catch (error) {
    return apiErrorHandler(error)
  }
})