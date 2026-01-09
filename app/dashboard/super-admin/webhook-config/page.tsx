export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WebhookConfigTable } from '@/components/webhook-config/webhook-config-table';
import { CreateWebhookConfigDialog } from '@/components/webhook-config/create-webhook-config-dialog';

export default async function WebhookConfigPage() {
  let webhookConfigs = [];
  let organizations = [];

  try {
    webhookConfigs = await prisma.webhookConfig.findMany({
      include: {
        organization: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  } catch (error) {
    console.error('Error fetching webhook configs:', error);
  }

  try {
    organizations = await prisma.organization.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  } catch (error) {
    console.error('Error fetching organizations:', error);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configuración de Webhooks</h1>
          <p className="text-muted-foreground">
            Gestiona endpoints de IA y agentes de voz para todas las clínicas
          </p>
        </div>
        <CreateWebhookConfigDialog organizations={organizations} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuraciones Activas</CardTitle>
        </CardHeader>
        <CardContent>
          <WebhookConfigTable configs={webhookConfigs} />
        </CardContent>
      </Card>
    </div>
  );
}
