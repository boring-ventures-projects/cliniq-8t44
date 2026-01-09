import { NextRequest, NextResponse } from 'next/server'
import { withAuth, apiErrorHandler } from '@/lib/middleware/api-auth'
import { prisma } from '@/lib/prisma'
import type { ApiResponse } from '@/lib/types'

export const GET = withAuth(async (req: NextRequest, user) => {
  try {
    const { searchParams } = new URL(req.url)
    const email = searchParams.get('email')
    const excludeId = searchParams.get('excludeId') // For edit mode

    if (!email) {
      return NextResponse.json({
        success: false,
        error: 'Email parameter is required'
      } as ApiResponse, { status: 400 })
    }

    const where: any = {
      email: {
        equals: email,
        mode: 'insensitive'
      }
    }

    // Exclude current doctor when editing
    if (excludeId) {
      where.id = { not: excludeId }
    }

    const existingDoctor = await prisma.doctor.findFirst({ where })

    return NextResponse.json({
      success: true,
      data: {
        exists: !!existingDoctor,
        doctor: existingDoctor ? {
          id: existingDoctor.id,
          name: existingDoctor.name,
          email: existingDoctor.email
        } : null
      }
    } as ApiResponse)
  } catch (error) {
    return apiErrorHandler(error)
  }
})