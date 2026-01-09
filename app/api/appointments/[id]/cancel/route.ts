import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/middleware/route-protection'
import { AppointmentRepository } from '@/lib/repositories/appointment-repository'
import { UserRole } from '@prisma/client'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAuth(async (user) => {
    try {
      const { id } = await params
      const appointment = await AppointmentRepository.findById(id)

      if (!appointment) {
        return NextResponse.json(
          { error: 'Appointment not found' },
          { status: 404 }
        )
      }

      // Check authorization
      if (user.role === UserRole.DOCTOR) {
        const doctorProfile = await prisma.doctor.findUnique({
          where: { userId: user.id },
        })

        if (appointment.doctorId !== doctorProfile?.id) {
          return NextResponse.json(
            { error: 'Access denied' },
            { status: 403 }
          )
        }
      } else if (
        user.role !== UserRole.SUPER_ADMIN &&
        user.organizationId !== appointment.organizationId
      ) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }

      // Check if appointment can be cancelled
      if (appointment.status === 'COMPLETED' || appointment.status === 'CANCELLED') {
        return NextResponse.json(
          { error: 'Cannot cancel this appointment' },
          { status: 400 }
        )
      }

      const updatedAppointment = await AppointmentRepository.update(
        id,
        { status: 'CANCELLED' }
      )

      return NextResponse.json(updatedAppointment)
    } catch (error) {
      console.error('Error cancelling appointment:', error)
      return NextResponse.json(
        { error: 'Failed to cancel appointment' },
        { status: 500 }
      )
    }
  })
}