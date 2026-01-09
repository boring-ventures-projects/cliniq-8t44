'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

interface WebhookConfig {
  id: string;
  organizationId: string;
  chatEndpointUrl: string;
  elevenLabsAgentId: string;
  elevenLabsApiKey?: string | null;
  isActive: boolean;
  organization: {
    id: string;
    name: string;
    slug: string;
  };
}

interface EditWebhookConfigDialogProps {
  config: WebhookConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditWebhookConfigDialog({
  config,
  open,
  onOpenChange,
}: EditWebhookConfigDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    chatEndpointUrl: config.chatEndpointUrl,
    elevenLabsAgentId: config.elevenLabsAgentId,
    elevenLabsApiKey: config.elevenLabsApiKey || '',
    isActive: config.isActive,
  });

  useEffect(() => {
    setFormData({
      chatEndpointUrl: config.chatEndpointUrl,
      elevenLabsAgentId: config.elevenLabsAgentId,
      elevenLabsApiKey: config.elevenLabsApiKey || '',
      isActive: config.isActive,
    });
  }, [config]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    try {
      const response = await fetch(`/api/webhook-config/${config.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: config.id,
          ...formData,
        }),
      });

      if (response.ok) {
        toast.success('Configuración actualizada exitosamente');
        onOpenChange(false);
        router.refresh();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al actualizar la configuración');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al actualizar la configuración');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar Configuración de Webhook</DialogTitle>
          <DialogDescription>
            Actualiza la configuración para {config.organization.name}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-chatEndpointUrl">Endpoint de Chat con IA *</Label>
            <Input
              id="edit-chatEndpointUrl"
              type="url"
              placeholder="https://..."
              value={formData.chatEndpointUrl}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, chatEndpointUrl: e.target.value }))
              }
              required
            />
            <p className="text-xs text-muted-foreground">
              URL del webhook que procesa las conversaciones del chat
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-elevenLabsAgentId">ID de Agente ElevenLabs *</Label>
            <Input
              id="edit-elevenLabsAgentId"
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
            <Label htmlFor="edit-elevenLabsApiKey">API Key de ElevenLabs (Opcional)</Label>
            <Input
              id="edit-elevenLabsApiKey"
              type="password"
              placeholder="sk_xxxxx o dejar vacío para no cambiar"
              value={formData.elevenLabsApiKey}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, elevenLabsApiKey: e.target.value }))
              }
            />
            <p className="text-xs text-muted-foreground">
              Opcional: API key personalizada para esta organización
            </p>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="edit-isActive">Estado Activo</Label>
              <p className="text-xs text-muted-foreground">
                Activar o desactivar esta configuración
              </p>
            </div>
            <Switch
              id="edit-isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({ ...prev, isActive: checked }))
              }
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
