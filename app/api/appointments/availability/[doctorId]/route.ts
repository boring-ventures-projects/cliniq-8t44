import { NextRequest, NextResponse } from 'next/server'
import { doctorRepository } from '@/lib/repositories/doctor.repository'
import { appointmentRepository } from '@/lib/repositories/appointment.repository'
import { withAuth, apiErrorHandler } from '@/lib/middleware/api-auth'
import { canAccessOrganization } from '@/lib/auth/auth.utils'
import type { ApiResponse } from '@/lib/types'

// GET /api/appointments/availability/[doctorId] - Check doctor availability
export const GET = withAuth(async (req: NextRequest, user) => {
  try {
    const { pathname, searchParams } = new URL(req.url)
    const doctorId = pathname.split('/')[4]
    const date = searchParams.get('date')
    const duration = parseInt(searchParams.get('duration') || '30')

    if (!date) {
      return NextResponse.json({
        success: false,
        error: 'Date parameter is required (YYYY-MM-DD format)'
      } as ApiResponse, { status: 400 })
    }

    // Get doctor to check organization access
    const doctor = await doctorRepository.findById(doctorId)
    if (!doctor) {
      return NextResponse.json({
        success: false,
        error: 'Doctor not found'
      } as ApiResponse, { status: 404 })
    }

    if (!canAccessOrganization(user, doctor.organizationId)) {
      return NextResponse.json({
        success: false,
        error: 'Access denied'
      } as ApiResponse, { status: 403 })
    }

    const requestedDate = new Date(date)
    const dayOfWeek = requestedDate.getDay()

    // Get doctor's schedule for the day
    const daySchedule = doctor.schedules.find(
      schedule => schedule.dayOfWeek === dayOfWeek && schedule.isActive
    )

    if (!daySchedule) {
      return NextResponse.json({
        success: true,
        data: {
          available: false,
          reason: 'Doctor does not work on this day',
          timeSlots: []
        }
      } as ApiResponse)
    }

    // Get existing appointments for the day
    const existingAppointments = await appointmentRepository.findByDoctorAndDate(
      doctorId,
      requestedDate
    )

    // Generate available time slots
    const timeSlots = generateTimeSlots(
      daySchedule.startTime,
      daySchedule.endTime,
      duration,
      existingAppointments.map(apt => ({
        start: apt.scheduledAt,
        duration: apt.duration
      }))
    )

    return NextResponse.json({
      success: true,
      data: {
        available: timeSlots.length > 0,
        schedule: {
          startTime: daySchedule.startTime,
          endTime: daySchedule.endTime
        },
        timeSlots,
        bookedSlots: existingAppointments.map(apt => ({
          time: apt.scheduledAt.toTimeString().substring(0, 5),
          duration: apt.duration,
          status: apt.status
        }))
      }
    } as ApiResponse)
  } catch (error) {
    return apiErrorHandler(error)
  }
})

function generateTimeSlots(
  startTime: string,
  endTime: string,
  duration: number,
  bookedSlots: { start: Date; duration: number }[]
): string[] {
  const slots: string[] = []
  const [startHour, startMinute] = startTime.split(':').map(Number)
  const [endHour, endMinute] = endTime.split(':').map(Number)

  const startMinutes = startHour * 60 + startMinute
  const endMinutes = endHour * 60 + endMinute

  for (let minutes = startMinutes; minutes + duration <= endMinutes; minutes += duration) {
    const slotTime = new Date()
    slotTime.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)

    // Check if this slot conflicts with existing appointments
    const hasConflict = bookedSlots.some(booked => {
      const bookedStart = booked.start
      const bookedEnd = new Date(bookedStart.getTime() + booked.duration * 60000)
      const slotEnd = new Date(slotTime.getTime() + duration * 60000)

      return (
        (slotTime >= bookedStart && slotTime < bookedEnd) ||
        (slotEnd > bookedStart && slotEnd <= bookedEnd) ||
        (slotTime <= bookedStart && slotEnd >= bookedEnd)
      )
    })

    if (!hasConflict) {
      slots.push(slotTime.toTimeString().substring(0, 5))
    }
  }

  return slots
}