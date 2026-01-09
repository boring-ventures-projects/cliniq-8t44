import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth/auth.utils'
import { apiErrorHandler } from '@/lib/middleware/api-auth'
import type { ApiResponse, AuthUser } from '@/lib/types'

export async function GET(req: NextRequest): Promise<NextResponse<ApiResponse<AuthUser>>> {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      data: user
    })
  } catch (error) {
    return apiErrorHandler(error)
  }
}