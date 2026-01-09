-- =====================================================
-- MIGRACIÓN: Agregar tabla webhook_configs
-- Fecha: 2025-09-30
-- Descripción: Sistema de configuración de webhooks e IA por organización
-- =====================================================

-- 1. Crear tabla webhook_configs
CREATE TABLE IF NOT EXISTS webhook_configs (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "organizationId" TEXT UNIQUE NOT NULL,

  -- URL del endpoint para el chat con IA (n8n, make, etc)
  "chatEndpointUrl" TEXT NOT NULL DEFAULT 'https://control.tecnocloud.com/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',

  -- ID del agente de voz de ElevenLabs
  "elevenLabsAgentId" VARCHAR(255) NOT NULL DEFAULT 'agent_8701k603f0m9eb9ajx6y0wm5ax98',

  -- API Key opcional de ElevenLabs (encriptada)
  "elevenLabsApiKey" TEXT,

  -- Estado activo/inactivo
  "isActive" BOOLEAN NOT NULL DEFAULT true,

  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

  -- Foreign key
  CONSTRAINT webhook_configs_organization_fkey
    FOREIGN KEY ("organizationId")
    REFERENCES organizations(id)
    ON DELETE CASCADE
);

-- 2. Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_webhook_configs_organization
  ON webhook_configs("organizationId");

CREATE INDEX IF NOT EXISTS idx_webhook_configs_active
  ON webhook_configs("isActive");

-- 3. Trigger para actualizar updatedAt automáticamente
CREATE OR REPLACE FUNCTION update_webhook_configs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_webhook_configs_updated_at ON webhook_configs;

CREATE TRIGGER trigger_update_webhook_configs_updated_at
  BEFORE UPDATE ON webhook_configs
  FOR EACH ROW
  EXECUTE FUNCTION update_webhook_configs_updated_at();

-- 4. Comentarios en la tabla para documentación
COMMENT ON TABLE webhook_configs IS 'Configuraciones de webhooks y agentes de IA por organización';
COMMENT ON COLUMN webhook_configs.chat_endpoint_url IS 'URL del webhook que procesa conversaciones de chat (n8n, Make, etc)';
COMMENT ON COLUMN webhook_configs.eleven_labs_agent_id IS 'ID del agente de voz de ElevenLabs';
COMMENT ON COLUMN webhook_configs.eleven_labs_api_key IS 'API Key opcional de ElevenLabs para la organización';
COMMENT ON COLUMN webhook_configs.is_active IS 'Indica si la configuración está activa';

-- 5. (Opcional) Crear configuraciones por defecto para organizaciones existentes
-- Descomentar si quieres crear configs automáticas para todas las clínicas existentes:
/*
INSERT INTO webhook_configs ("organizationId", "chatEndpointUrl", "elevenLabsAgentId", "isActive")
SELECT
  id,
  'https://control.tecnocloud.com/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1',
  'agent_8701k603f0m9eb9ajx6y0wm5ax98',
  true
FROM organizations
WHERE id NOT IN (SELECT "organizationId" FROM webhook_configs);
*/

-- 6. Verificar que la migración fue exitosa
DO $$
BEGIN
  IF EXISTS (
    SELECT FROM information_schema.tables
    WHERE table_name = 'webhook_configs'
  ) THEN
    RAISE NOTICE 'Tabla webhook_configs creada exitosamente';
  ELSE
    RAISE EXCEPTION 'Error: La tabla webhook_configs no fue creada';
  END IF;
END $$;

-- =====================================================
-- FIN DE MIGRACIÓN
-- =====================================================
