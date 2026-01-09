import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Deshabilitar verificación SSL en desarrollo
if (process.env.NODE_ENV !== 'production') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clinicId, userId, message } = body;

    if (!message || !userId) {
      return NextResponse.json(
        { error: 'Faltan parámetros requeridos (message, userId)' },
        { status: 400 }
      );
    }

    if (!clinicId) {
      return NextResponse.json(
        { error: 'clinicId es requerido' },
        { status: 400 }
      );
    }

    // URL por defecto para el webhook
    const DEFAULT_WEBHOOK_URL = 'https://boring-ventures-n8nwithpostgres-234fec-51-79-49-161.traefik.me/webhook/fccbef54-c068-4a9b-8a56-b2492910b8d1';

    // Intentar obtener la configuración de webhook desde la base de datos
    let webhookUrl = DEFAULT_WEBHOOK_URL;

    try {
      const webhookConfig = await prisma.webhookConfig.findUnique({
        where: { organization_id: clinicId },
        select: {
          chat_endpoint_url: true,
          is_active: true,
        },
      });

      // Si existe configuración activa, usarla; si no, usar el default
      if (webhookConfig?.is_active && webhookConfig.chat_endpoint_url) {
        webhookUrl = webhookConfig.chat_endpoint_url;
      }
    } catch (dbError) {
      console.warn('No se pudo obtener webhook config de DB, usando default:', dbError);
      // Continúa con la URL por defecto
    }

    console.log('Enviando solicitud a webhook:', webhookUrl);
    console.log('Datos enviados:', { clinicId, userId, message });

    // Realizar la solicitud al webhook de n8n
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'ClinicAI/1.0',
      },
      body: JSON.stringify({
        clinicId,
        userId,
        message,
        timestamp: new Date().toISOString(),
      }),
    });

    console.log('Respuesta del webhook:', {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries())
    });

    if (!response.ok) {
      let errorDetails;
      try {
        errorDetails = await response.text();
        console.error('Detalles del error:', errorDetails);
      } catch (e) {
        console.error('No se pudo leer el error:', e);
      }

      // Si el webhook no está disponible (404, 500, etc), devolver mensaje por defecto
      if (response.status === 404 || response.status >= 500) {
        console.warn('⚠️ Webhook no disponible, usando respuesta por defecto');
        return NextResponse.json({
          response: '¡Hola! 👋 Soy el asistente de tu clínica. El sistema de IA está temporalmente fuera de línea. Por favor, contacta directamente con la clínica para asistencia inmediata.',
          timestamp: new Date().toISOString(),
          status: 'success',
          fallback: true
        });
      }

      return NextResponse.json(
        {
          error: 'Error en el servicio de chat',
          status: response.status,
          statusText: response.statusText,
          details: errorDetails || 'Sin detalles adicionales'
        },
        { status: response.status }
      );
    }

    // Obtener la respuesta del webhook
    const responseText = await response.text();
    console.log('Texto de respuesta crudo:', responseText);

    let botResponse: string;

    if (!responseText || responseText.trim() === '') {
      botResponse = '¡Hola! 👋 Soy MediBot. ¿En qué puedo ayudarte hoy?';
    } else {
      try {
        // Intentar parsear como JSON
        const data = JSON.parse(responseText);
        botResponse = data.response || data.output || data.message || responseText;
      } catch (jsonError) {
        // Si no es JSON válido, usar el texto directamente
        botResponse = responseText;
      }

      // Limpiar la respuesta
      botResponse = botResponse
        .replace(/\\n/g, '\n')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\')
        .trim();
    }

    console.log('Respuesta procesada:', botResponse);

    // Devolver la respuesta estructurada
    return NextResponse.json({
      response: botResponse,
      timestamp: new Date().toISOString(),
      status: 'success'
    });

  } catch (error) {
    console.error('Error en proxy de chat:', error);
    return NextResponse.json(
      {
        error: 'Error interno del servidor',
        message: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}

// Manejar solicitudes OPTIONS para CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}