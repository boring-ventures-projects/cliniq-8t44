import { NextRequest, NextResponse } from 'next/server'
import { organizationRepository } from '@/lib/repositories/organization.repository'
import { withOrganizationAccess, apiErrorHandler } from '@/lib/middleware/api-auth'
import type { ApiResponse } from '@/lib/types'

// GET /api/organizations/[id]/stats - Get organization statistics
export const GET = withOrganizationAccess((req) => {
  const { pathname } = new URL(req.url)
  return pathname.split('/')[3] // Extract ID from path
})(async (req: NextRequest) => {
  try {
    const { pathname } = new URL(req.url)
    const id = pathname.split('/')[3]

    const stats = await organizationRepository.getStats(id)

    return NextResponse.json({
      success: true,
      data: stats
    } as ApiResponse<typeof stats>)
  } catch (error) {
    return apiErrorHandler(error)
  }
})