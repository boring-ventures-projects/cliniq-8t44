import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import type { AuthUser, UserRole } from '@/lib/types'

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return null
    }

    // Get user details from our database
    try {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        include: {
          organization: true
        }
      })

      if (!dbUser) {
        // Fallback: use Supabase auth data
        console.log('⚠️ DB user not found, using Supabase auth fallback for:', user.email)
        const metadataRole = user.user_metadata?.role as UserRole | undefined
        return {
          id: user.id,
          email: user.email!,
          name: user.user_metadata?.name || user.user_metadata?.full_name || user.email!,
          role: metadataRole || 'CLINIC_ADMIN',
          organizationId: user.user_metadata?.organizationId || '96a40384-b19f-4cf1-b7c6-bf080004cc8e'
        }
      }

      return {
        id: dbUser.id,
        email: dbUser.email,
        name: dbUser.name || user.user_metadata?.name || user.email,
        role: dbUser.role,
        organizationId: dbUser.organizationId || undefined
      }
    } catch (dbError: any) {
      // Database connection failed - use Supabase auth as fallback
      console.error('🚨 Database error in getCurrentUser, using auth fallback:', dbError.message)
      const metadataRole = user.user_metadata?.role as UserRole | undefined
      return {
        id: user.id,
        email: user.email!,
        name: user.user_metadata?.name || user.user_metadata?.full_name || user.email!,
        role: metadataRole || 'CLINIC_ADMIN',
        organizationId: user.user_metadata?.organizationId || '96a40384-b19f-4cf1-b7c6-bf080004cc8e'
      }
    }
  } catch (error) {
    console.error('Error getting current user:', error)
    return null
  }
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('Authentication required')
  }
  return user
}

export async function requireRole(allowedRoles: UserRole[]): Promise<AuthUser> {
  const user = await requireAuth()

  if (!allowedRoles.includes(user.role)) {
    throw new Error('Insufficient permissions')
  }

  return user
}

export async function requireSuperAdmin(): Promise<AuthUser> {
  return requireRole(['SUPER_ADMIN'])
}

export async function requireOrganizationAccess(organizationId: string): Promise<AuthUser> {
  const user = await requireAuth()

  // Super admins can access any organization
  if (user.role === 'SUPER_ADMIN') {
    return user
  }

  // Other users must belong to the organization
  if (user.organizationId !== organizationId) {
    throw new Error('Access denied to this organization')
  }

  return user
}

export async function requireDoctorAccess(doctorId: string): Promise<AuthUser> {
  const user = await requireAuth()

  // Super admins can access any doctor
  if (user.role === 'SUPER_ADMIN') {
    return user
  }

  // Get doctor to check organization
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { organizationId: true, userId: true }
  })

  if (!doctor) {
    throw new Error('Doctor not found')
  }

  // Doctors can only access their own profile
  if (user.role === 'DOCTOR' && doctor.userId !== user.id) {
    throw new Error('Access denied')
  }

  // Clinic admins can access doctors in their organization
  if (user.role === 'CLINIC_ADMIN' && doctor.organizationId !== user.organizationId) {
    throw new Error('Access denied to this doctor')
  }

  return user
}

export function canAccessOrganization(user: AuthUser, organizationId: string): boolean {
  return user.role === 'SUPER_ADMIN' || user.organizationId === organizationId
}

export function canManageOrganization(user: AuthUser, organizationId?: string): boolean {
  if (user.role === 'SUPER_ADMIN') return true
  if (user.role === 'CLINIC_ADMIN' && organizationId === user.organizationId) return true
  return false
}

export function canManageDoctor(user: AuthUser, doctor: { organizationId: string; userId?: string | null }): boolean {
  if (user.role === 'SUPER_ADMIN') return true
  if (user.role === 'CLINIC_ADMIN' && doctor.organizationId === user.organizationId) return true
  if (user.role === 'DOCTOR' && doctor.userId === user.id) return true
  return false
}