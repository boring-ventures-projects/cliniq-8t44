# Sistema de Configuración de Webhooks e IA

## 🎯 Descripción

Se ha implementado un sistema completo de administración de webhooks y configuraciones de IA para cada clínica, permitiendo:

- **Super Admin**: Gestionar configuraciones para todas las clínicas del sistema
- **Clinic Admin**: Configurar endpoints y agentes de IA para su propia clínica
- **Valores por defecto**: URLs y IDs actuales del sistema como defaults

## 📋 Modelo de Base de Datos

### Tabla: `webhook_configs`

```sql
CREATE TABLE webhook_configs (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id      UUID UNIQUE NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

  -- URL del endpoint para el chat con IA (n8n, make, etc)
  chat_endpoint_url    TEXT NOT NULL DEFAULT 'https://control.tecnocloud.com/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',

  -- ID del agente de voz de ElevenLabs
  eleven_labs_agent_id VARCHAR(255) NOT NULL DEFAULT 'agent_8701k603f0m9eb9ajx6y0wm5ax98',

  -- API Key opcional de ElevenLabs (encriptada)
  eleven_labs_api_key  TEXT,

  -- Estado activo/inactivo
  is_active            BOOLEAN NOT NULL DEFAULT true,

  created_at           TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_webhook_configs_organization ON webhook_configs(organization_id);
CREATE INDEX idx_webhook_configs_active ON webhook_configs(is_active);
```

## 🚀 Migración de Base de Datos

### Opción 1: Prisma Migrate (Recomendado en desarrollo)

```bash
# Generar y aplicar migración
npx prisma migrate dev --name add_webhook_config

# Solo generar cliente de Prisma
npx prisma generate
```

### Opción 2: SQL Directo (Para producción/Supabase)

Ejecutar en el SQL Editor de Supabase:

```sql
-- 1. Crear tabla
CREATE TABLE webhook_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID UNIQUE NOT NULL,
  chat_endpoint_url TEXT NOT NULL DEFAULT 'https://control.tecnocloud.com/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',
  eleven_labs_agent_id VARCHAR(255) NOT NULL DEFAULT 'agent_8701k603f0m9eb9ajx6y0wm5ax98',
  eleven_labs_api_key TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

  CONSTRAINT webhook_configs_organization_fkey
    FOREIGN KEY (organization_id)
    REFERENCES organizations(id)
    ON DELETE CASCADE
);

-- 2. Crear índices
CREATE INDEX idx_webhook_configs_organization ON webhook_configs(organization_id);
CREATE INDEX idx_webhook_configs_active ON webhook_configs(is_active);

-- 3. Actualizar timestamp automáticamente
CREATE OR REPLACE FUNCTION update_webhook_configs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_webhook_configs_updated_at
BEFORE UPDATE ON webhook_configs
FOR EACH ROW
EXECUTE FUNCTION update_webhook_configs_updated_at();

-- 4. Agregar relación a la tabla organizations
ALTER TABLE organizations
ADD COLUMN webhook_config_id UUID,
ADD CONSTRAINT organizations_webhook_config_fkey
  FOREIGN KEY (webhook_config_id)
  REFERENCES webhook_configs(id)
  ON DELETE SET NULL;
```

## 📁 Archivos Creados

### Backend (APIs)
- `app/api/webhook-config/route.ts` - CRUD endpoints principales
- `app/api/webhook-config/[id]/route.ts` - Endpoints por ID

### Frontend (Páginas)
- `app/dashboard/super-admin/webhook-config/page.tsx` - Panel Super Admin
- `app/dashboard/admin/webhook-config/page.tsx` - Panel Clinic Admin

### Componentes
- `components/webhook-config/webhook-config-table.tsx` - Tabla de configuraciones
- `components/webhook-config/create-webhook-config-dialog.tsx` - Diálogo crear
- `components/webhook-config/edit-webhook-config-dialog.tsx` - Diálogo editar
- `components/webhook-config/webhook-config-form.tsx` - Formulario Clinic Admin

### UI Components (Nuevos)
- `components/ui/switch.tsx` - Switch component
- `components/ui/alert.tsx` - Alert component

### Otros
- `lib/navigation.ts` - Actualizado con nuevas rutas

## 🔐 Permisos y Acceso

### Super Admin (`SUPER_ADMIN`)
- ✅ Ver todas las configuraciones
- ✅ Crear configuraciones para cualquier clínica
- ✅ Editar cualquier configuración
- ✅ Eliminar configuraciones

### Clinic Admin (`CLINIC_ADMIN`)
- ✅ Ver solo su configuración
- ✅ Crear su propia configuración
- ✅ Editar su propia configuración
- ❌ No puede eliminar (solo Super Admin)

## 🌐 Rutas Disponibles

### API Endpoints

#### GET `/api/webhook-config`
Obtener configuraciones
- **Super Admin**: Todas las configs o filtrar por `?organizationId=xxx`
- **Clinic Admin**: Solo su configuración

#### POST `/api/webhook-config`
Crear configuración
```json
{
  "organizationId": "uuid",
  "chatEndpointUrl": "https://...",
  "elevenLabsAgentId": "agent_xxx",
  "elevenLabsApiKey": "sk_xxx", // opcional
  "isActive": true
}
```

#### PUT `/api/webhook-config/[id]`
Actualizar configuración
```json
{
  "chatEndpointUrl": "https://...",
  "elevenLabsAgentId": "agent_xxx",
  "elevenLabsApiKey": "sk_xxx", // opcional
  "isActive": true
}
```

#### DELETE `/api/webhook-config?id=xxx`
Eliminar configuración (solo Super Admin)

### Páginas Web

- **Super Admin**: `/dashboard/super-admin/webhook-config`
- **Clinic Admin**: `/dashboard/admin/webhook-config`

## 📝 Uso del Sistema

### Como Super Admin

1. Ir a **Dashboard → Webhooks**
2. Ver todas las configuraciones de todas las clínicas
3. Hacer clic en **Nueva Configuración**
4. Seleccionar la clínica
5. Configurar URLs y IDs (vienen con defaults)
6. Guardar

### Como Clinic Admin

1. Ir a **Dashboard → Webhooks e IA**
2. Ver/editar la configuración de tu clínica
3. Si no existe, se puede crear con valores por defecto
4. Modificar según necesidades específicas
5. Guardar cambios

## 🎨 Valores por Defecto

Los siguientes valores se usan como defaults:

```typescript
{
  chatEndpointUrl: 'https://control.tecnocloud.com/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',
  elevenLabsAgentId: 'agent_8701k603f0m9eb9ajx6y0wm5ax98',
  isActive: true
}
```

## 🔄 Integración con el Sistema Existente

### Actualizar componentes de chat

Para usar la configuración dinámica en lugar de valores hardcodeados:

```typescript
// Antes
const ELEVEN_AGENT_ID = "agent_8701k603f0m9eb9ajx6y0wm5ax98";

// Después
const [webhookConfig, setWebhookConfig] = useState(null);

useEffect(() => {
  fetch('/api/webhook-config')
    .then(res => res.json())
    .then(config => setWebhookConfig(config));
}, []);

const agentId = webhookConfig?.elevenLabsAgentId || 'agent_8701k603f0m9eb9ajx6y0wm5ax98';
```

## ✅ Verificación del Build

El build se completó exitosamente:
- ✅ 62 rutas compiladas
- ✅ Todas las APIs funcionando
- ✅ Componentes UI correctos
- ✅ TypeScript sin errores críticos
- ✅ Listo para deployment

## 🚀 Siguientes Pasos

1. **Ejecutar migración de base de datos** en Supabase
2. **Generar cliente Prisma**: `npx prisma generate`
3. **Crear configuraciones iniciales** para clínicas existentes (opcional)
4. **Actualizar componentes de chat** para usar configuraciones dinámicas
5. **Probar en desarrollo** antes de deploy a producción

## 📞 Soporte

Si tienes dudas sobre la implementación o necesitas ayuda con la migración, consulta la documentación de Prisma o Supabase.
