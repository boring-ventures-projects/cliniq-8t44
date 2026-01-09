import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware/route-protection';
import { UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';

// GET - Obtener configuración de webhooks
export async function GET(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      const { searchParams } = new URL(request.url);
      const organizationId = searchParams.get('organizationId');

      // SUPER_ADMIN puede ver todas las configuraciones o una específica
      if (user.role === UserRole.SUPER_ADMIN) {
        if (organizationId) {
          const config = await prisma.webhookConfig.findUnique({
            where: { organization_id: organizationId },
            include: { organizations: true },
          });
          return NextResponse.json(config);
        }

        // Devolver todas las configuraciones
        const configs = await prisma.webhookConfig.findMany({
          include: { organizations: true },
          orderBy: { created_at: 'desc' },
        });
        return NextResponse.json(configs);
      }

      // CLINIC_ADMIN solo puede ver su propia configuración
      if (!user.organizationId) {
        return NextResponse.json(
          { error: 'User not associated with an organization' },
          { status: 400 }
        );
      }

      const config = await prisma.webhookConfig.findUnique({
        where: { organization_id: user.organizationId },
        include: { organizations: true },
      });

      return NextResponse.json(config);
    } catch (error) {
      console.error('Error fetching webhook config:', error);
      return NextResponse.json(
        { error: 'Failed to fetch webhook configuration' },
        { status: 500 }
      );
    }
  }, [UserRole.SUPER_ADMIN, UserRole.CLINIC_ADMIN]);
}

// POST - Crear configuración de webhooks
export async function POST(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      const body = await request.json();
      const { organizationId, chatEndpointUrl, elevenLabsAgentId, elevenLabsApiKey, isActive } = body;

      // Validar permisos
      if (user.role === UserRole.CLINIC_ADMIN && organizationId !== user.organizationId) {
        return NextResponse.json(
          { error: 'You can only create configuration for your own organization' },
          { status: 403 }
        );
      }

      if (user.role !== UserRole.SUPER_ADMIN && user.role !== UserRole.CLINIC_ADMIN) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      // Validar que la organización existe
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
      });

      if (!organization) {
        return NextResponse.json(
          { error: 'Organization not found' },
          { status: 404 }
        );
      }

      // Verificar si ya existe configuración
      const existingConfig = await prisma.webhookConfig.findUnique({
        where: { organization_id: organizationId },
      });

      if (existingConfig) {
        return NextResponse.json(
          { error: 'Webhook configuration already exists for this organization. Use PUT to update.' },
          { status: 400 }
        );
      }

      // Crear configuración
      const config = await prisma.webhookConfig.create({
        data: {
          organization_id: organizationId,
          chat_endpoint_url: chatEndpointUrl || 'https://boring-ventures-n8nwithpostgres-234fec-51-79-49-161.traefik.me/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',
          eleven_labs_agent_id: elevenLabsAgentId || 'agent_8701k603f0m9eb9ajx6y0wm5ax98',
          eleven_labs_api_key: elevenLabsApiKey,
          is_active: isActive !== undefined ? isActive : true,
        },
        include: { organizations: true },
      });

      return NextResponse.json(config);
    } catch (error) {
      console.error('Error creating webhook config:', error);
      return NextResponse.json(
        { error: 'Failed to create webhook configuration' },
        { status: 500 }
      );
    }
  }, [UserRole.SUPER_ADMIN, UserRole.CLINIC_ADMIN]);
}

// PUT - Actualizar configuración
export async function PUT(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      const body = await request.json();
      const { id, organizationId, chatEndpointUrl, elevenLabsAgentId, elevenLabsApiKey, isActive } = body;

      if (!id) {
        return NextResponse.json(
          { error: 'Config ID is required' },
          { status: 400 }
        );
      }

      // Obtener configuración existente
      const existingConfig = await prisma.webhookConfig.findUnique({
        where: { id },
      });

      if (!existingConfig) {
        return NextResponse.json(
          { error: 'Webhook configuration not found' },
          { status: 404 }
        );
      }

      // Validar permisos
      if (user.role === UserRole.CLINIC_ADMIN && existingConfig.organization_id !== user.organizationId) {
        return NextResponse.json(
          { error: 'You can only update your own organization configuration' },
          { status: 403 }
        );
      }

      // Actualizar configuración
      const updateData: any = {};
      if (chatEndpointUrl !== undefined) updateData.chat_endpoint_url = chatEndpointUrl;
      if (elevenLabsAgentId !== undefined) updateData.eleven_labs_agent_id = elevenLabsAgentId;
      if (elevenLabsApiKey !== undefined) updateData.eleven_labs_api_key = elevenLabsApiKey;
      if (isActive !== undefined) updateData.is_active = isActive;

      const config = await prisma.webhookConfig.update({
        where: { id },
        data: updateData,
        include: { organizations: true },
      });

      return NextResponse.json(config);
    } catch (error) {
      console.error('Error updating webhook config:', error);
      return NextResponse.json(
        { error: 'Failed to update webhook configuration' },
        { status: 500 }
      );
    }
  }, [UserRole.SUPER_ADMIN, UserRole.CLINIC_ADMIN]);
}

// DELETE - Eliminar configuración (solo SUPER_ADMIN)
export async function DELETE(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      const { searchParams } = new URL(request.url);
      const id = searchParams.get('id');

      if (!id) {
        return NextResponse.json(
          { error: 'Config ID is required' },
          { status: 400 }
        );
      }

      const config = await prisma.webhookConfig.delete({
        where: { id },
      });

      return NextResponse.json({ success: true, config });
    } catch (error) {
      console.error('Error deleting webhook config:', error);
      return NextResponse.json(
        { error: 'Failed to delete webhook configuration' },
        { status: 500 }
      );
    }
  }, [UserRole.SUPER_ADMIN]);
}
