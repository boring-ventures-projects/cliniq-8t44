import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/clinic/[clinicId]/doctors
export async function GET(req: NextRequest, { params }: any) {
  const { clinicId } = params
  try {
    const doctors = await prisma.doctor.findMany({
      where: { organizationId: clinicId },
      select: {
        id: true,
        name: true,
        email: true,
        specialization: true,
        phone: true,
      },
    })
    return NextResponse.json(doctors)
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener doctores' }, { status: 500 })
  }
}
