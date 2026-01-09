import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST /api/clinic/[clinicId]/appointments
export async function POST(req: NextRequest, { params }: any) {
  const { clinicId } = params
  try {
    const body = await req.json()
    const { doctorId, patientId, scheduledAt, notes } = body
    if (!doctorId || !patientId || !scheduledAt) {
      return NextResponse.json({ error: 'Faltan datos obligatorios' }, { status: 400 })
    }
    const appointment = await prisma.appointment.create({
      data: {
        organizationId: clinicId,
        doctorId,
        patientId,
        scheduledAt: new Date(scheduledAt),
        notes,
        status: 'SCHEDULED',
      },
    })
    return NextResponse.json(appointment)
  } catch (error) {
    return NextResponse.json({ error: 'Error al crear cita' }, { status: 500 })
  }
}
