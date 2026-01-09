import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ChatbotService } from '@/lib/chatbot/chatbot-service'
import type { ApiResponse } from '@/lib/types'

// GET - Retrieve chat messages for a conversation
export async function GET(
  req: NextRequest,
  { params }: any
) {
  try {
    const { searchParams } = new URL(req.url)
    const conversationId = searchParams.get('conversationId')
    const patientPhone = searchParams.get('phone')

    if (!conversationId && !patientPhone) {
      return NextResponse.json({
        success: false,
        error: 'conversationId or phone is required'
      } as ApiResponse, { status: 400 })
    }

    // Find or create conversation
    let conversation
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: {
          id: conversationId,
          organizationId: params.organizationId
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' }
          },
          patient: true
        }
      })
    } else if (patientPhone) {
      // Find patient first
      const patient = await prisma.patient.findUnique({
        where: {
          phone: patientPhone,
          organizationId: params.organizationId
        }
      })

      if (!patient) {
        return NextResponse.json({
          success: false,
          error: 'Patient not found'
        } as ApiResponse, { status: 404 })
      }

      // Find existing conversation or create new one
      conversation = await prisma.conversation.findFirst({
        where: {
          patientId: patient.id,
          organizationId: params.organizationId,
          status: 'OPEN'
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' }
          },
          patient: true
        }
      })

      if (!conversation) {
        conversation = await prisma.conversation.create({
          data: {
            patientId: patient.id,
            organizationId: params.organizationId,
            status: 'OPEN'
          },
          include: {
            messages: {
              orderBy: { createdAt: 'asc' }
            },
            patient: true
          }
        })
      }
    }

    if (!conversation) {
      return NextResponse.json({
        success: false,
        error: 'Conversation not found'
      } as ApiResponse, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: {
        conversation,
        messages: conversation.messages
      }
    } as ApiResponse)

  } catch (error) {
    console.error('Error fetching chat:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse, { status: 500 })
  }
}

// POST - Send a new message
export async function POST(
  req: NextRequest,
  { params }: any
) {
  try {
    const body = await req.json()
    const { conversationId, patientPhone, userId, message, senderType = 'USER' } = body

    if (!message || !message.trim()) {
      return NextResponse.json({
        success: false,
        error: 'Message is required'
      } as ApiResponse, { status: 400 })
    }

    // Find or create conversation
    let conversation
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: {
          id: conversationId,
          organizationId: params.organizationId
        },
        include: { patient: true }
      })
    } else if (patientPhone) {
      // Find or create patient
      let patient = await prisma.patient.findUnique({
        where: {
          phone: patientPhone,
          organizationId: params.organizationId
        }
      })

      if (!patient) {
        // Create new patient if phone is provided
        patient = await prisma.patient.create({
          data: {
            phone: patientPhone,
            name: `Paciente ${patientPhone}`, // Default name
            organizationId: params.organizationId
          }
        })
      }

      // Find or create conversation
      conversation = await prisma.conversation.findFirst({
        where: {
          patientId: patient.id,
          organizationId: params.organizationId,
          status: 'OPEN'
        },
        include: { patient: true }
      })

      if (!conversation) {
        conversation = await prisma.conversation.create({
          data: {
            patientId: patient.id,
            organizationId: params.organizationId,
            status: 'OPEN'
          },
          include: { patient: true }
        })
      }
    } else {
      return NextResponse.json({
        success: false,
        error: 'conversationId or patientPhone is required'
      } as ApiResponse, { status: 400 })
    }

    if (!conversation) {
      return NextResponse.json({
        success: false,
        error: 'Could not create or find conversation'
      } as ApiResponse, { status: 400 })
    }

    // Save user message
    const userMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        content: message.trim(),
        senderType
      }
    })

    // Generar respuesta del bot si el remitente es USER
    let botResponse = null
    if (senderType === 'USER') {
      try {
        const bot = await ChatbotService.processMessage({
          message,
          organizationId: params.organizationId,
          patientId: conversation.patientId,
          conversationId: conversation.id
        })

        botResponse = await prisma.message.create({
          data: {
            conversationId: conversation.id,
            content: bot.message,
            senderType: 'BOT'
          }
        })
      } catch (error) {
        console.error('Error generating bot response:', error)
        // Continuar sin respuesta del bot si hay error
      }
    }

    // Update conversation lastMessageAt
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() }
    })

    return NextResponse.json({
      success: true,
      data: {
        userMessage,
        botResponse,
        conversationId: conversation.id
      }
    } as ApiResponse)

  } catch (error) {
    console.error('Error sending message:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse, { status: 500 })
  }
}