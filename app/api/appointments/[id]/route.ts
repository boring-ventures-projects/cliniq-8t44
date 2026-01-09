import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/middleware/route-protection'
import { AppointmentRepository } from '@/lib/repositories/appointment-repository'
import { UserRole } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { parseISO } from 'date-fns'

export async function GET(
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

      return NextResponse.json(appointment)
    } catch (error) {
      console.error('Error fetching appointment:', error)
      return NextResponse.json(
        { error: 'Failed to fetch appointment' },
        { status: 500 }
      )
    }
  })
}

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

      const body = await request.json()
      const {
        doctorId,
        patientId,
        scheduledAt,
        duration,
        status,
        notes,
        serviceId,
      } = body

      const updateData: any = {}

      if (doctorId !== undefined) updateData.doctorId = doctorId
      if (patientId !== undefined) updateData.patientId = patientId
      if (scheduledAt !== undefined) updateData.scheduledAt = parseISO(scheduledAt)
      if (duration !== undefined) updateData.duration = duration
      if (status !== undefined) updateData.status = status
      if (notes !== undefined) updateData.notes = notes
      if (serviceId !== undefined) updateData.serviceId = serviceId

      const updatedAppointment = await AppointmentRepository.update(
        id,
        updateData
      )

      return NextResponse.json(updatedAppointment)
    } catch (error: any) {
      console.error('Error updating appointment:', error)

      if (error.message === 'Time slot is not available') {
        return NextResponse.json(
          { error: 'Time slot is not available' },
          { status: 409 }
        )
      }

      return NextResponse.json(
        { error: 'Failed to update appointment' },
        { status: 500 }
      )
    }
  })
}

export async function DELETE(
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
      if (
        user.role !== UserRole.SUPER_ADMIN &&
        user.organizationId !== appointment.organizationId
      ) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        )
      }

      await prisma.appointment.delete({
        where: { id }
      })

      return NextResponse.json({ message: 'Appointment deleted successfully' })
    } catch (error) {
      console.error('Error deleting appointment:', error)
      return NextResponse.json(
        { error: 'Failed to delete appointment' },
        { status: 500 }
      )
    }
  })
}