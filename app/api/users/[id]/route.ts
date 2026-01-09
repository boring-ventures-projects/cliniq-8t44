import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/middleware/route-protection'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAuth(async (user) => {
    try {
      const { id } = await params

      // Only super admins or the user themselves can view user details
      if (user.role !== 'SUPER_ADMIN' && user.id !== id) {
        return NextResponse.json({
          success: false,
          error: 'Access denied'
        }, { status: 403 })
      }

      const targetUser = await prisma.user.findUnique({
        where: { id },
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

      if (!targetUser) {
        return NextResponse.json({
          success: false,
          error: 'User not found'
        }, { status: 404 })
      }

      return NextResponse.json({
        success: true,
        data: {
          ...targetUser,
          organizationName: targetUser.organization?.name || null,
        }
      })
    } catch (error) {
      console.error('Error fetching user:', error)
      return NextResponse.json({
        success: false,
        error: 'Internal server error'
      }, { status: 500 })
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

      // Only super admins can update other users
      if (user.role !== 'SUPER_ADMIN' && user.id !== id) {
        return NextResponse.json({
          success: false,
          error: 'Access denied'
        }, { status: 403 })
      }

      const body = await request.json()
      const { email, name, role, organizationId } = body

      // Check if target user exists
      const targetUser = await prisma.user.findUnique({
        where: { id }
      })

      if (!targetUser) {
        return NextResponse.json({
          success: false,
          error: 'User not found'
        }, { status: 404 })
      }

      // Prevent users from modifying their own role or deactivating themselves
      if (user.id === id) {
        if (role !== undefined && role !== targetUser.role) {
          return NextResponse.json({
            success: false,
            error: 'You cannot change your own role'
          }, { status: 400 })
        }
      }

      // Only super admins can change roles
      if (role !== undefined && user.role !== 'SUPER_ADMIN') {
        return NextResponse.json({
          success: false,
          error: 'Only super admins can change user roles'
        }, { status: 403 })
      }

      // Validate role if provided
      if (role && !['SUPER_ADMIN', 'CLINIC_ADMIN', 'DOCTOR'].includes(role)) {
        return NextResponse.json({
          success: false,
          error: 'Invalid role'
        }, { status: 400 })
      }

      // For non-super admin users, organizationId is required
      if (role && role !== 'SUPER_ADMIN' && !organizationId && !targetUser.organizationId) {
        return NextResponse.json({
          success: false,
          error: 'Organization is required for non-super admin users'
        }, { status: 400 })
      }

      // Check if email is being changed and if it's unique
      if (email && email !== targetUser.email) {
        const existingUser = await prisma.user.findUnique({
          where: { email }
        })
        if (existingUser) {
          return NextResponse.json({
            success: false,
            error: 'User with this email already exists'
          }, { status: 409 })
        }

        // Update email in Supabase Auth
        const { error: authError } = await supabase.auth.admin.updateUserById(
          id,
          { email }
        )
        if (authError) {
          console.error('Supabase auth error:', authError)
          return NextResponse.json({
            success: false,
            error: 'Failed to update auth email'
          }, { status: 400 })
        }
      }

      // Update user in database
      const updatedUser = await prisma.user.update({
        where: { id },
        data: {
          ...(email !== undefined && { email }),
          ...(name !== undefined && { name }),
          ...(role !== undefined && { role }),
          ...(organizationId !== undefined && { organizationId: role === 'SUPER_ADMIN' ? null : organizationId }),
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

      // Update user metadata in Supabase
      await supabase.auth.admin.updateUserById(id, {
        user_metadata: {
          name: updatedUser.name,
          role: updatedUser.role,
          organizationId: updatedUser.organizationId,
        }
      })

      return NextResponse.json({
        success: true,
        data: {
          ...updatedUser,
          organizationName: updatedUser.organization?.name || null,
        },
        message: 'User updated successfully'
      })
    } catch (error) {
      console.error('Error updating user:', error)
      return NextResponse.json({
        success: false,
        error: 'Internal server error'
      }, { status: 500 })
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

      // Only super admins can delete users
      if (user.role !== 'SUPER_ADMIN') {
        return NextResponse.json({
          success: false,
          error: 'Access denied'
        }, { status: 403 })
      }

      // Prevent deleting yourself
      if (user.id === id) {
        return NextResponse.json({
          success: false,
          error: 'You cannot delete yourself'
        }, { status: 400 })
      }

      // Check if target user exists
      const targetUser = await prisma.user.findUnique({
        where: { id }
      })

      if (!targetUser) {
        return NextResponse.json({
          success: false,
          error: 'User not found'
        }, { status: 404 })
      }

      // Delete user from database first
      await prisma.user.delete({
        where: { id }
      })

      // Delete user from Supabase Auth
      const { error: authError } = await supabase.auth.admin.deleteUser(id)
      if (authError) {
        console.error('Supabase auth error:', authError)
        // Log error but don't fail the request since database deletion succeeded
      }

      return NextResponse.json({
        success: true,
        message: 'User deleted successfully'
      })
    } catch (error) {
      console.error('Error deleting user:', error)
      return NextResponse.json({
        success: false,
        error: 'Internal server error'
      }, { status: 500 })
    }
  })
}