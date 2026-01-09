import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const webhookUrl = process.env.NEXT_PUBLIC_CLINIC_CHAT_ENDPOINT;

  if (!webhookUrl) {
    return NextResponse.json({ error: 'Webhook URL no configurada' });
  }

  try {
    console.log('Probando webhook:', webhookUrl);

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'ClinicAI-Test/1.0',
      },
      body: JSON.stringify({
        clinicId: 'test-clinic',
        userId: 'test-user',
        message: 'Hola, este es un test',
        timestamp: new Date().toISOString(),
      }),
    });

    const responseText = await response.text();

    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      body: responseText,
      webhookUrl,
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Error al probar webhook',
      message: error instanceof Error ? error.message : 'Error desconocido',
      webhookUrl,
    });
  }
}