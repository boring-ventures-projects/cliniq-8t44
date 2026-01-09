import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ChatbotService } from '@/lib/chatbot/chatbot-service';
import { SenderType } from '@prisma/client';

interface ManyChatWebhook {
  phone: string;
  message: string;
  organizationSlug: string;
  conversationId?: string;
  metadata?: Record<string, any>;
}

export async function POST(request: NextRequest) {
  try {
    const body: ManyChatWebhook = await request.json();
    const { phone, message, organizationSlug, conversationId } = body;

    // Validate required fields
    if (!phone || !message || !organizationSlug) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Find organization by slug
    const organization = await prisma.organization.findUnique({
      where: { slug: organizationSlug },
    });

    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Find or create patient
    let patient = await prisma.patient.findFirst({
      where: {
        phone,
        organizationId: organization.id,
      },
    });

    if (!patient) {
      // Create new patient with minimal info
      patient = await prisma.patient.create({
        data: {
          phone,
          name: `Usuario ${phone}`,
          organizationId: organization.id,
        },
      });
    }

    // Find or create conversation
    let conversation;
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });
    }

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          patientId: patient.id,
          organizationId: organization.id,
          status: 'OPEN',
        },
      });
    }

    // Store user message
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderType: SenderType.USER,
        content: message,
      },
    });

    // Process message with chatbot
    const chatbotResponse = await ChatbotService.processMessage({
      message,
      organizationId: organization.id,
      patientId: patient.id,
      conversationId: conversation.id,
    });

    // Store bot response
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderType: SenderType.BOT,
        content: chatbotResponse.message,
      },
    });

    // Return response for ManyChat
    return NextResponse.json({
      success: true,
      conversationId: conversation.id,
      response: chatbotResponse.message,
      actions: chatbotResponse.actions,
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}