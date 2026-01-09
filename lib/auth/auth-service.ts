import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { UserRole } from '@prisma/client';
import type { User, AuthError } from '@supabase/supabase-js';

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  organizationId: string | null;
}

export class AuthService {
  static async getSession() {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                cookieStore.set(name, value, options);
              });
            } catch (error) {
              // Handle server component restrictions
            }
          },
        },
      }
    );

    const { data: { session }, error } = await supabase.auth.getSession();

    if (error || !session) {
      return null;
    }

    return session;
  }

  static async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const session = await this.getSession();

      if (!session?.user?.id) {
        return null;
      }

      const user = await prisma.user.findUnique({
        where: {
          id: session.user.id,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          organizationId: true,
        },
      });

      return user;
    } catch (error) {
      console.error('Error fetching user:', error);
      // Return null instead of throwing to avoid breaking the app
      return null;
    }
  }

  static async requireAuth(): Promise<AuthUser> {
    const user = await this.getCurrentUser();

    if (!user) {
      throw new Error('Authentication required');
    }

    return user;
  }

  static async requireRole(allowedRoles: UserRole[]): Promise<AuthUser> {
    const user = await this.requireAuth();

    if (!allowedRoles.includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    return user;
  }

  static async requireOrganization(): Promise<AuthUser> {
    const user = await this.requireAuth();

    if (!user.organizationId) {
      throw new Error('Organization membership required');
    }

    return user;
  }

  static async canAccessOrganization(organizationId: string): Promise<boolean> {
    const user = await this.getCurrentUser();

    if (!user) return false;

    // Super admin can access all organizations
    if (user.role === UserRole.SUPER_ADMIN) return true;

    // Other users can only access their own organization
    return user.organizationId === organizationId;
  }

  static async canManageUsers(): Promise<boolean> {
    const user = await this.getCurrentUser();
    if (!user) return false;

    return user.role === UserRole.SUPER_ADMIN || user.role === UserRole.CLINIC_ADMIN;
  }

  static async canManageDoctors(): Promise<boolean> {
    const user = await this.getCurrentUser();
    if (!user) return false;

    return user.role === UserRole.SUPER_ADMIN || user.role === UserRole.CLINIC_ADMIN;
  }

  static async canManageAppointments(): Promise<boolean> {
    const user = await this.getCurrentUser();
    if (!user) return false;

    // All roles can manage appointments (with different scopes)
    return true;
  }

  static async canViewAnalytics(): Promise<boolean> {
    const user = await this.getCurrentUser();
    if (!user) return false;

    // All roles can view analytics (with different scopes)
    return true;
  }

  static async createUser(
    email: string,
    password: string,
    role: UserRole,
    name?: string,
    organizationId?: string
  ): Promise<{ user: User | null; error: AuthError | null }> {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                cookieStore.set(name, value, options);
              });
            } catch (error) {
              // Handle server component restrictions
            }
          },
        },
      }
    );

    // Create auth user in Supabase
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError || !authData.user) {
      return { user: null, error: authError };
    }

    try {
      // Create user profile in database
      const user = await prisma.user.create({
        data: {
          id: authData.user.id,
          email,
          name,
          role,
          organizationId,
        },
      });

      return { user: user as any, error: null };
    } catch (dbError) {
      // Rollback auth user creation if database creation fails
      // Note: This requires admin API access
      console.error('Failed to create user profile:', dbError);
      return { user: null, error: dbError as any };
    }
  }
}