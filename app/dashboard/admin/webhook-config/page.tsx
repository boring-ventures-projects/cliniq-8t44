'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Webhook, Settings } from 'lucide-react';
import { WebhookConfigForm } from '@/components/webhook-config/webhook-config-form';

export default function AdminWebhookConfigPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configuración de Webhooks e IA</h1>
          <p className="text-muted-foreground">
            Configura los endpoints de IA y agentes de voz para tu clínica
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Configuración de Webhooks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Webhook className="h-5 w-5" />
              Endpoints y Configuración de IA
            </CardTitle>
            <CardDescription>
              Configura las URLs de los webhooks y los IDs de agentes de IA
            </CardDescription>
          </CardHeader>
          <CardContent>
            <WebhookConfigForm />
          </CardContent>
        </Card>

        {/* Información de Ayuda */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Información de Configuración
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div>
              <h4 className="font-semibold text-foreground mb-2">Endpoint de Chat con IA</h4>
              <p>
                URL del webhook que procesa las conversaciones del chat. Por defecto se usa el endpoint
                configurado en el sistema, pero puedes personalizarlo para tu clínica.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-2">ID de Agente ElevenLabs</h4>
              <p>
                Identificador único de tu agente de voz en ElevenLabs. Este se usa para las
                conversaciones por voz con los pacientes.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-2">API Key de ElevenLabs (Opcional)</h4>
              <p>
                Si tu clínica tiene su propia cuenta de ElevenLabs, puedes ingresar tu API key aquí.
                De lo contrario, se usará la configuración global del sistema.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
