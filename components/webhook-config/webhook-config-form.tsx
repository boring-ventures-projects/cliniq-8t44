'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCurrentUser } from '@/lib/hooks/use-current-user';

interface WebhookConfig {
  id: string;
  organization_id: string;
  chat_endpoint_url: string;
  eleven_labs_agent_id: string;
  eleven_labs_api_key?: string | null;
  is_active: boolean;
}

export function WebhookConfigForm() {
  const router = useRouter();
  const { user, isLoading: userLoading } = useCurrentUser();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState<WebhookConfig | null>(null);
  const [formData, setFormData] = useState({
    chatEndpointUrl: 'https://control.tecnocloud.com/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',
    elevenLabsAgentId: 'agent_8701k603f0m9eb9ajx6y0wm5ax98',
    elevenLabsApiKey: '',
    isActive: true,
  });

  useEffect(() => {
    if (user?.organizationId) {
      loadConfig();
    }
  }, [user]);

  const loadConfig = async () => {
    if (!user?.organizationId) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/webhook-config?organizationId=${user.organizationId}`);

      if (response.ok) {
        const data = await response.json();
        if (data) {
          setConfig(data);
          setFormData({
            chatEndpointUrl: data.chat_endpoint_url || 'https://boring-ventures-n8nwithpostgres-234fec-51-79-49-161.traefik.me/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',
            elevenLabsAgentId: data.eleven_labs_agent_id || 'agent_8701k603f0m9eb9ajx6y0wm5ax98',
            elevenLabsApiKey: data.eleven_labs_api_key || '',
            isActive: data.is_active !== undefined ? data.is_active : true,
          });
        }
      }
    } catch (error) {
      console.error('Error loading config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.organizationId) {
      toast.error('No se pudo identificar la organización');
      return;
    }

    setSaving(true);
    try {
      const method = config ? 'PUT' : 'POST';
      const url = config ? `/api/webhook-config/${config.id}` : '/api/webhook-config';

      const body = config
        ? { id: config.id, ...formData }
        : { organizationId: user.organizationId, ...formData };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        toast.success('Configuración guardada exitosamente');
        await loadConfig();
        router.refresh();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al guardar la configuración');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al guardar la configuración');
    } finally {
      setSaving(false);
    }
  };

  if (userLoading || loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user?.organizationId) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          No estás asociado a ninguna organización. Contacta al administrador del sistema.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {config && (
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            Ya existe una configuración para tu organización. Puedes modificarla a continuación.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="chatEndpointUrl">Endpoint de Chat con IA *</Label>
        <Input
          id="chatEndpointUrl"
          type="url"
          placeholder="https://..."
          value={formData.chatEndpointUrl}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, chatEndpointUrl: e.target.value }))
          }
          required
        />
        <p className="text-xs text-muted-foreground">
          URL del webhook que procesa las conversaciones del chat (n8n, Make, etc)
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="elevenLabsAgentId">ID de Agente ElevenLabs *</Label>
        <Input
          id="elevenLabsAgentId"
          placeholder="agent_xxxxx"
          value={formData.elevenLabsAgentId}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, elevenLabsAgentId: e.target.value }))
          }
          required
        />
        <p className="text-xs text-muted-foreground">
          Identificador único del agente de voz en ElevenLabs
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="elevenLabsApiKey">API Key de ElevenLabs (Opcional)</Label>
        <Input
          id="elevenLabsApiKey"
          type="password"
          placeholder={config ? 'Dejar vacío para no cambiar' : 'sk_xxxxx'}
          value={formData.elevenLabsApiKey}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, elevenLabsApiKey: e.target.value }))
          }
        />
        <p className="text-xs text-muted-foreground">
          Opcional: Si tu clínica tiene una cuenta propia de ElevenLabs, ingresa el API key aquí
        </p>
      </div>

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div className="space-y-0.5">
          <Label htmlFor="isActive">Estado Activo</Label>
          <p className="text-xs text-muted-foreground">
            Activar o desactivar esta configuración
          </p>
        </div>
        <Switch
          id="isActive"
          checked={formData.isActive}
          onCheckedChange={(checked) =>
            setFormData((prev) => ({ ...prev, isActive: checked }))
          }
        />
      </div>

      <div className="flex gap-3 justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Guardar Configuración
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
