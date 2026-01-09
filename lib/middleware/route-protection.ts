import { AuthService } from '@/lib/auth/auth-service';
import { UserRole } from '@prisma/client';
import { NextResponse } from 'next/server';

export class RouteProtection {
  static async requireAuth() {
    try {
      const user = await AuthService.requireAuth();
      return { user, error: null };
    } catch (error) {
      return {
        user: null,
        error: NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      };
    }
  }

  static async requireRoles(allowedRoles: UserRole[]) {
    try {
      const user = await AuthService.requireRole(allowedRoles);
      return { user, error: null };
    } catch (error) {
      return {
        user: null,
        error: NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        )
      };
    }
  }

  static async requireSuperAdmin() {
    return this.requireRoles([UserRole.SUPER_ADMIN]);
  }

  static async requireClinicAdmin() {
    return this.requireRoles([UserRole.CLINIC_ADMIN, UserRole.SUPER_ADMIN]);
  }

  static async requireDoctor() {
    return this.requireRoles([UserRole.DOCTOR, UserRole.CLINIC_ADMIN, UserRole.SUPER_ADMIN]);
  }

  static async requireStaff() {
    return this.requireRoles([UserRole.STAFF, UserRole.DOCTOR, UserRole.CLINIC_ADMIN, UserRole.SUPER_ADMIN]);
  }

  static async requireOrganizationAccess(organizationId: string) {
    const { user, error } = await this.requireAuth();

    if (error) return { user: null, error };

    const canAccess = await AuthService.canAccessOrganization(organizationId);

    if (!canAccess) {
      return {
        user: null,
        error: NextResponse.json(
          { error: 'Access to this organization denied' },
          { status: 403 }
        )
      };
    }

    return { user, error: null };
  }
}

// Helper function for API routes
export async function withAuth<T = any>(
  handler: (user: any) => Promise<T>,
  requiredRoles?: UserRole[]
) {
  if (requiredRoles && requiredRoles.length > 0) {
    const { user, error } = await RouteProtection.requireRoles(requiredRoles);
    if (error) return error;
    return handler(user);
  }

  const { user, error } = await RouteProtection.requireAuth();
  if (error) return error;

  return handler(user);
}