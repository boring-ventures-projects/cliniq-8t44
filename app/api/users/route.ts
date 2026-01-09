import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/middleware/route-protection'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      // Only super admins can list all users
      if (user.role !== 'SUPER_ADMIN') {
        return NextResponse.json({
          success: false,
          error: 'Access denied'
        }, { status: 403 })
      }

      const { searchParams } = new URL(request.url)
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '50')
      const search = searchParams.get('search') || ''
      const role = searchParams.get('role') || ''

      const skip = (page - 1) * limit

      const where: any = {}

      if (search) {
        where.OR = [
          { email: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
        ]
      }

      if (role && role !== 'all') {
        where.role = role
      }

      const [users, totalCount] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            organizationId: true,
            createdAt: true,
            updatedAt: true,
            organization: {
              select: {
                id: true,
                name: true,
              }
            }
          }
        }),
        prisma.user.count({ where })
      ])

      const usersWithOrgName = users.map(user => ({
        ...user,
        organizationName: user.organization?.name || null,
      }))

      return NextResponse.json({
        success: true,
        data: usersWithOrgName,
        pagination: {
          page,
          limit,
          total: totalCount,
          pages: Math.ceil(totalCount / limit)
        }
      })
    } catch (error) {
      console.error('Error fetching users:', error)
      return NextResponse.json({
        success: false,
        error: 'Internal server error'
      }, { status: 500 })
    }
  })
}

export async function POST(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      // Only super admins can create users
      if (user.role !== 'SUPER_ADMIN') {
        return NextResponse.json({
          success: false,
          error: 'Access denied'
        }, { status: 403 })
      }

      const body = await request.json()
      const { email, password, name, role, organizationId } = body

      if (!email || !password || !name || !role) {
        return NextResponse.json({
          success: false,
          error: 'Email, password, name, and role are required'
        }, { status: 400 })
      }

      // Validate role
      if (!['SUPER_ADMIN', 'CLINIC_ADMIN', 'DOCTOR'].includes(role)) {
        return NextResponse.json({
          success: false,
          error: 'Invalid role'
        }, { status: 400 })
      }

      // For non-super admin users, organizationId is required
      if (role !== 'SUPER_ADMIN' && !organizationId) {
        return NextResponse.json({
          success: false,
          error: 'Organization is required for non-super admin users'
        }, { status: 400 })
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email }
      })

      if (existingUser) {
        return NextResponse.json({
          success: false,
          error: 'User with this email already exists'
        }, { status: 409 })
      }

      // Create user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          name,
          role,
          organizationId: role === 'SUPER_ADMIN' ? null : organizationId,
        }
      })

      if (authError) {
        console.error('Supabase auth error:', authError)
        return NextResponse.json({
          success: false,
          error: authError.message || 'Failed to create auth user'
        }, { status: 400 })
      }

      // Create user in database
      const newUser = await prisma.user.create({
        data: {
          id: authData.user.id,
          email,
          name,
          role,
          organizationId: role === 'SUPER_ADMIN' ? null : organizationId,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          organizationId: true,
          createdAt: true,
          updatedAt: true,
          organization: {
            select: {
              id: true,
              name: true,
            }
          }
        }
      })

      return NextResponse.json({
        success: true,
        data: {
          ...newUser,
          organizationName: newUser.organization?.name || null,
        },
        message: 'User created successfully'
      }, { status: 201 })
    } catch (error) {
      console.error('Error creating user:', error)
      return NextResponse.json({
        success: false,
        error: 'Internal server error'
      }, { status: 500 })
    }
  })
}