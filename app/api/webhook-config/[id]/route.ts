import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware/route-protection';
import { UserRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';

// GET - Obtener configuración específica
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withAuth(async (user) => {
    try {
      const params = await context.params;
      const { id } = params;

      const config = await prisma.webhookConfig.findUnique({
        where: { id },
        include: { organization: true },
      });

      if (!config) {
        return NextResponse.json(
          { error: 'Webhook configuration not found' },
          { status: 404 }
        );
      }

      // Validar permisos
      if (user.role === UserRole.CLINIC_ADMIN && config.organizationId !== user.organizationId) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }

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

// PUT - Actualizar configuración
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withAuth(async (user) => {
    try {
      const params = await context.params;
      const { id } = params;
      const body = await request.json();

      const { chatEndpointUrl, elevenLabsAgentId, elevenLabsApiKey, isActive } = body;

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
      if (user.role === UserRole.CLINIC_ADMIN && existingConfig.organizationId !== user.organizationId) {
        return NextResponse.json(
          { error: 'You can only update your own organization configuration' },
          { status: 403 }
        );
      }

      // Actualizar configuración
      const updateData: any = {};
      if (chatEndpointUrl !== undefined) updateData.chatEndpointUrl = chatEndpointUrl;
      if (elevenLabsAgentId !== undefined) updateData.elevenLabsAgentId = elevenLabsAgentId;
      if (elevenLabsApiKey !== undefined) updateData.elevenLabsApiKey = elevenLabsApiKey;
      if (isActive !== undefined) updateData.isActive = isActive;

      const config = await prisma.webhookConfig.update({
        where: { id },
        data: updateData,
        include: { organization: true },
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
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return withAuth(async (user) => {
    try {
      const params = await context.params;
      const { id } = params;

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
