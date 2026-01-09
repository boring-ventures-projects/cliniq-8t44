import { NextRequest, NextResponse } from 'next/server';
import { OrganizationRepository } from '@/lib/repositories/organization-repository';
import { withAuth } from '@/lib/middleware/route-protection';
import { UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { clearUserCache } from '@/app/api/user/current/route';

export async function GET(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      const organizations = await OrganizationRepository.findAll({
        includeRelations: true,
      });

      // Filter organizations based on user role
      const filteredOrganizations = user.role === UserRole.SUPER_ADMIN
        ? organizations
        : organizations.filter(org => org.id === user.organizationId);

      return NextResponse.json(filteredOrganizations);
    } catch (error) {
      console.error('Error fetching organizations:', error);
      return NextResponse.json(
        { error: 'Failed to fetch organizations' },
        { status: 500 }
      );
    }
  });
}

export async function POST(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      console.log('🏥 POST /api/organizations - User:', { id: user.id, email: user.email, role: user.role, organizationId: user.organizationId });

      const body = await request.json();
      console.log('📝 Request body:', body);

      const {
        name,
        slug,
        email,
        phone,
        address,
        description,
        adminEmail,
        adminName,
        adminPassword,
      } = body;

      // Check permissions based on role
      if (user.role === UserRole.CLINIC_ADMIN) {
        console.log('👤 CLINIC_ADMIN creating organization');
        // CLINIC_ADMIN can only create an organization if they don't have one
        if (user.organizationId) {
          console.log('❌ User already has organization:', user.organizationId);
          return NextResponse.json(
            { error: 'You already belong to an organization and cannot create another one' },
            { status: 403 }
          );
        }
        // For CLINIC_ADMIN creating their own organization, they become the admin
        // So we use their details if not provided
        if (!adminEmail) body.adminEmail = user.email;
        if (!adminName) body.adminName = user.name || user.email;
      } else if (user.role !== UserRole.SUPER_ADMIN) {
        console.log('❌ Insufficient permissions for role:', user.role);
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      // Validate required fields
      if (!name || !slug) {
        return NextResponse.json(
          { error: 'Name and slug are required' },
          { status: 400 }
        );
      }

      // For SUPER_ADMIN, adminEmail, adminName, adminPassword are required
      if (user.role === UserRole.SUPER_ADMIN && (!adminEmail || !adminName || !adminPassword)) {
        return NextResponse.json(
          { error: 'Admin details are required when creating organization as Super Admin' },
          { status: 400 }
        );
      }

      // Check if slug is unique
      const existingOrg = await OrganizationRepository.findBySlug(slug);
      if (existingOrg) {
        return NextResponse.json(
          { error: 'Organization slug already exists' },
          { status: 400 }
        );
      }

      let organization;

      if (user.role === UserRole.CLINIC_ADMIN) {
        console.log('🏗️ Creating organization for existing CLINIC_ADMIN user');
        // For CLINIC_ADMIN, create organization and assign to existing user
        const orgData = {
          name,
          slug,
          email,
          phone,
          address,
          description,
        };
        console.log('📋 Organization data:', orgData);
        console.log('👤 User ID:', user.id);

        organization = await OrganizationRepository.createForExistingUser(orgData, user.id);
        console.log('✅ Organization created successfully:', organization.id);

        // Limpiar el cache del usuario para que se actualice el organizationId
        clearUserCache(user.id, user.email);
      } else {
        console.log('🏗️ Creating organization with new admin user (SUPER_ADMIN)');
        // For SUPER_ADMIN, create organization with new admin user
        const organizationData = {
          name,
          slug,
          email,
          phone,
          address,
          description,
          adminEmail: body.adminEmail || user.email,
          adminName: body.adminName || user.name || user.email,
          adminPassword: body.adminPassword || 'temp-password-' + Date.now(),
        };
        console.log('📋 Organization data with admin:', organizationData);
        organization = await OrganizationRepository.create(organizationData);
        console.log('✅ Organization created successfully:', organization.id);
      }

      return NextResponse.json(organization);
    } catch (error) {
      console.error('❌ Error creating organization:', error);
      console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack available');

      const errorMessage = error instanceof Error ? error.message : 'Error al crear la organización';

      return NextResponse.json(
        { error: errorMessage },
        { status: 500 }
      );
    }
  }, [UserRole.SUPER_ADMIN, UserRole.CLINIC_ADMIN]);
}