'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

interface Organization {
  id: string;
  name: string;
  slug: string;
}

interface CreateWebhookConfigDialogProps {
  organizations: Organization[];
}

export function CreateWebhookConfigDialog({ organizations }: CreateWebhookConfigDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    organizationId: '',
    chatEndpointUrl: 'https://control.tecnocloud.com/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',
    elevenLabsAgentId: 'agent_8701k603f0m9eb9ajx6y0wm5ax98',
    elevenLabsApiKey: '',
    isActive: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.organizationId) {
      toast.error('Debes seleccionar una organización');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/webhook-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success('Configuración creada exitosamente');
        setOpen(false);
        setFormData({
          organizationId: '',
          chatEndpointUrl: 'https://control.tecnocloud.com/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',
          elevenLabsAgentId: 'agent_8701k603f0m9eb9ajx6y0wm5ax98',
          elevenLabsApiKey: '',
          isActive: true,
        });
        router.refresh();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al crear la configuración');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al crear la configuración');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Configuración
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Crear Configuración de Webhook</DialogTitle>
          <DialogDescription>
            Configura los endpoints de IA y agentes de voz para una organización
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="organizationId">Organización *</Label>
            <Select
              value={formData.organizationId}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, organizationId: value }))
              }
            >
              <SelectTrigger id="organizationId">
                <SelectValue placeholder="Selecciona una organización" />
              </SelectTrigger>
              <SelectContent>
                {organizations.map((org) => (
                  <SelectItem key={org.id} value={org.id}>
                    {org.name} ({org.slug})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
              placeholder="sk_xxxxx"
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
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creando...' : 'Crear Configuración'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
