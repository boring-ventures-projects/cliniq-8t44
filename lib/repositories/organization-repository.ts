import { prisma } from '@/lib/prisma';
import { OrgStatus, Prisma, UserRole } from '@prisma/client';
import { AuthService } from '@/lib/auth/auth-service';

export class OrganizationRepository {
  static async create(data: {
    name: string;
    slug: string;
    email?: string;
    phone?: string;
    address?: string;
    description?: string;
    adminEmail: string;
    adminName: string;
    adminPassword: string;
  }) {
    const { adminEmail, adminName, adminPassword, ...orgData } = data;

    try {
      // First create the organization
      const organization = await prisma.organization.create({
        data: {
          ...orgData,
          status: OrgStatus.ACTIVE,
        },
      });

      try {
        // Then create admin user via Supabase Auth
        const { user: authUser, error: authError } = await AuthService.createUser(
          adminEmail,
          adminPassword,
          UserRole.CLINIC_ADMIN,
          adminName,
          organization.id
        );

        if (authError) {
          // Rollback: delete organization if user creation fails
          await prisma.organization.delete({ where: { id: organization.id } });
          throw new Error(`Error al crear el usuario administrador: ${authError.message}`);
        }

        return organization;
      } catch (userError) {
        // Ensure organization is deleted if user creation fails
        await prisma.organization.delete({ where: { id: organization.id } }).catch(() => {});
        throw userError;
      }
    } catch (error: any) {
      // Handle Prisma unique constraint errors
      if (error.code === 'P2002') {
        const field = error.meta?.target?.[0];
        if (field === 'email') {
          throw new Error('Ya existe una organización con este email');
        } else if (field === 'slug') {
          throw new Error('Ya existe una organización con este slug');
        }
      }
      throw error;
    }
  }

  // Create organization for existing user (CLINIC_ADMIN case)
  static async createForExistingUser(
    data: {
      name: string;
      slug: string;
      email?: string;
      phone?: string;
      address?: string;
      description?: string;
    },
    userId: string
  ) {
    console.log('🏗️ OrganizationRepository.createForExistingUser - Data:', data);
    console.log('👤 User ID to update:', userId);

    // Use a transaction to ensure both org creation and user update
    return await prisma.$transaction(async (tx) => {
      console.log('📝 Creating organization in transaction...');
      // Create organization
      const organization = await tx.organization.create({
        data: {
          ...data,
          status: OrgStatus.ACTIVE,
        },
      });
      console.log('✅ Organization created in DB:', organization.id);

      console.log('👤 Updating user organizationId...');
      // Update existing user to be assigned to this organization
      await tx.user.update({
        where: { id: userId },
        data: { organizationId: organization.id },
      });
      console.log('✅ User updated successfully');

      return organization;
    });
  }

  static async findAll(params?: {
    status?: OrgStatus;
    includeRelations?: boolean;
  }) {
    const include = params?.includeRelations
      ? {
          _count: {
            select: {
              users: true,
              doctors: true,
              patients: true,
              appointments: true,
            },
          },
          subscription: {
            include: {
              plan: true,
            },
          },
        }
      : undefined;

    return await prisma.organization.findMany({
      where: params?.status ? { status: params.status } : undefined,
      include,
      orderBy: { createdAt: 'desc' },
    });
  }

  static async findById(id: string) {
    return await prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            doctors: true,
            patients: true,
            appointments: true,
          },
        },
        subscription: {
          include: {
            plan: true,
          },
        },
      },
    });
  }

  static async findBySlug(slug: string) {
    return await prisma.organization.findUnique({
      where: { slug },
    });
  }

  static async update(id: string, data: Partial<Prisma.OrganizationUpdateInput>) {
    return await prisma.organization.update({
      where: { id },
      data,
    });
  }

  static async updateStatus(id: string, status: OrgStatus) {
    return await prisma.organization.update({
      where: { id },
      data: { status },
    });
  }

  static async delete(id: string) {
    // This will cascade delete all related records
    return await prisma.organization.delete({
      where: { id },
    });
  }

  static async getStats(organizationId: string) {
    const [userCount, doctorCount, patientCount, appointmentCount] = await Promise.all([
      prisma.user.count({ where: { organizationId } }),
      prisma.doctor.count({ where: { organizationId } }),
      prisma.patient.count({ where: { organizationId } }),
      prisma.appointment.count({ where: { organizationId } }),
    ]);

    return {
      users: userCount,
      doctors: doctorCount,
      patients: patientCount,
      appointments: appointmentCount,
    };
  }

  static async canDeleteAdmin(organizationId: string, userId: string): Promise<boolean> {
    // Check if the organization has more than one admin
    const adminCount = await prisma.user.count({
      where: {
        organizationId,
        role: UserRole.CLINIC_ADMIN,
      },
    });

    return adminCount > 1;
  }
}