import { prisma } from '@/lib/prisma';
import { AppointmentRepository } from '@/lib/repositories/appointment-repository';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface ChatbotContext {
  message: string;
  organizationId: string;
  patientId: string;
  conversationId: string;
}

interface ChatbotResponse {
  message: string;
  actions?: any[];
}

interface ChatbotTool {
  name: string;
  description: string;
  execute: (params: any, context: ChatbotContext) => Promise<any>;
}

export class ChatbotService {
  private static tools: ChatbotTool[] = [
    {
      name: 'listar_doctores',
      description: 'Lista los doctores disponibles en la clínica',
      execute: async (params, context) => {
        const doctors = await prisma.doctor.findMany({
          where: {
            organizationId: context.organizationId,
          },
          select: {
            id: true,
            name: true,
            specialization: true,
          },
        });

        return doctors.map(d => ({
          id: d.id,
          nombre: d.name,
          especialidad: d.specialization,
        }));
      },
    },
    {
      name: 'ver_disponibilidad',
      description: 'Muestra los horarios disponibles de un doctor',
      execute: async (params, context) => {
        const { doctorId, date } = params;

        const targetDate = date ? new Date(date) : new Date();
        const slots = await AppointmentRepository.getAvailableSlots(
          doctorId,
          targetDate,
          30
        );

        return slots.map(slot => format(slot, 'HH:mm', { locale: es }));
      },
    },
    {
      name: 'agendar_cita',
      description: 'Agenda una cita con un doctor',
      execute: async (params, context) => {
        const { doctorId, fecha, hora, motivo } = params;

        try {
          const scheduledAt = new Date(`${fecha}T${hora}`);

          const appointment = await AppointmentRepository.create({
            patientId: context.patientId,
            doctorId,
            organizationId: context.organizationId,
            scheduledAt,
            notes: motivo,
            source: 'whatsapp',
          });

          return {
            success: true,
            citaId: appointment.id,
            mensaje: `Cita agendada para el ${format(scheduledAt, "d 'de' MMMM 'a las' HH:mm", { locale: es })}`,
          };
        } catch (error: any) {
          return {
            success: false,
            error: error.message || 'No se pudo agendar la cita',
          };
        }
      },
    },
    {
      name: 'ver_mis_citas',
      description: 'Muestra las citas del paciente',
      execute: async (params, context) => {
        const appointments = await prisma.appointment.findMany({
          where: {
            patientId: context.patientId,
            status: {
              in: ['SCHEDULED', 'CONFIRMED'],
            },
            scheduledAt: {
              gte: new Date(),
            },
          },
          include: {
            doctor: true,
          },
          orderBy: {
            scheduledAt: 'asc',
          },
          take: 5,
        });

        return appointments.map(apt => ({
          id: apt.id,
          fecha: format(apt.scheduledAt, "d 'de' MMMM 'a las' HH:mm", { locale: es }),
          doctor: apt.doctor.name,
          estado: apt.status === 'CONFIRMED' ? 'Confirmada' : 'Programada',
        }));
      },
    },
  ];

  static async processMessage(context: ChatbotContext): Promise<ChatbotResponse> {
    try {
      const organization = await prisma.organization.findUnique({
        where: { id: context.organizationId },
        select: {
          name: true,
          phone: true,
          address: true,
          settings: true,
        },
      });

      const patient = await prisma.patient.findUnique({
        where: { id: context.patientId },
        select: {
          name: true,
          phone: true,
        },
      });

      const systemPrompt = `
Eres un asistente virtual de ${organization?.name || 'la clínica'}.
Tu objetivo es ayudar a los pacientes a agendar citas y responder preguntas sobre la clínica.

Información de la clínica:
- Nombre: ${organization?.name}
- Teléfono: ${organization?.phone || 'No disponible'}
- Dirección: ${organization?.address || 'No disponible'}

Paciente actual:
- Nombre: ${patient?.name}
- Teléfono: ${patient?.phone}

Herramientas disponibles:
${this.tools.map(t => `- ${t.name}: ${t.description}`).join('\n')}

Responde de manera amigable, profesional y concisa.
Si el usuario quiere agendar una cita, guíalo paso a paso:
1. Preguntar el motivo de la consulta
2. Mostrar doctores disponibles
3. Seleccionar fecha y hora
4. Confirmar la cita

IMPORTANTE: Responde siempre en español.
`;

      let response = await this.generateAIResponse(systemPrompt, context.message);

      const toolResponse = await this.checkAndExecuteTools(context);
      if (toolResponse) {
        response = this.formatToolResponse(toolResponse);
      }

      return {
        message: response,
        actions: [],
      };
    } catch (error) {
      console.error('Error processing chatbot message:', error);
      return {
        message: 'Lo siento, hubo un error procesando tu mensaje. Por favor intenta nuevamente.',
        actions: [],
      };
    }
  }

  private static async generateAIResponse(systemPrompt: string, userMessage: string): Promise<string> {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('hola') || lowerMessage.includes('buenos')) {
      return '¡Hola! 👋 Soy el asistente virtual de la clínica. ¿En qué puedo ayudarte hoy? Puedo ayudarte a:\n\n1. Agendar una cita\n2. Ver tus citas programadas\n3. Conocer nuestros doctores\n4. Información de la clínica';
    }

    if (lowerMessage.includes('cita') || lowerMessage.includes('agendar')) {
      return '¡Por supuesto! Te ayudaré a agendar una cita. ¿Cuál es el motivo de tu consulta?';
    }

    if (lowerMessage.includes('doctor')) {
      return 'Tenemos excelentes doctores especializados. ¿Te gustaría ver la lista de doctores disponibles?';
    }

    return 'Entiendo. ¿En qué más puedo ayudarte? Puedo agendar citas, mostrar información de doctores o responder preguntas sobre la clínica.';
  }

  private static async checkAndExecuteTools(context: ChatbotContext): Promise<any> {
    const message = context.message.toLowerCase();

    if (message.includes('ver mis citas') || message.includes('mis citas')) {
      const tool = this.tools.find(t => t.name === 'ver_mis_citas');
      if (tool) {
        return await tool.execute({}, context);
      }
    }

    if (message.includes('lista de doctores') || message.includes('ver doctores')) {
      const tool = this.tools.find(t => t.name === 'listar_doctores');
      if (tool) {
        return await tool.execute({}, context);
      }
    }

    return null;
  }

  private static formatToolResponse(response: any): string {
    if (Array.isArray(response)) {
      if (response.length === 0) {
        return 'No encontré información disponible en este momento.';
      }

      if ((response as any)[0].especialidad) {
        let message = '📋 Estos son nuestros doctores disponibles:\n\n';
        (response as any[]).forEach((doc, index) => {
          message += `${index + 1}. Dr. ${doc.nombre}\n   Especialidad: ${doc.especialidad}\n\n`;
        });
        message += '¿Con cuál doctor te gustaría agendar una cita?';
        return message;
      }

      if ((response as any)[0].doctor) {
        let message = '📅 Tus próximas citas:\n\n';
        (response as any[]).forEach((apt, index) => {
          message += `${index + 1}. ${apt.fecha}\n   Doctor: ${apt.doctor}\n   Estado: ${apt.estado}\n\n`;
        });
        return message;
      }
    }

    if ((response as any).success !== undefined) {
      if ((response as any).success) {
        return `✅ ${(response as any).mensaje || 'Operación exitosa'}`;
      } else {
        return `❌ ${(response as any).error || 'Hubo un error procesando tu solicitud'}`;
      }
    }

    return JSON.stringify(response);
  }

  static async getRAGContext(organizationId: string, query: string): Promise<string[]> {
    try {
      const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
      if (!OPENAI_API_KEY) return [];

      const embedRes = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          input: query,
          model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
        }),
      });
      if (!embedRes.ok) return [];
      const embedJson = await embedRes.json();
      const embedding = embedJson.data?.[0]?.embedding as number[] | undefined;
      if (!embedding) return [];

      const results = await prisma.$queryRawUnsafe<any[]>(
        `SELECT content FROM clinic_knowledge WHERE "organizationId" = $1 ORDER BY embedding <#> $2 LIMIT 5`,
        organizationId,
        embedding as unknown as any
      );
      return results.map(r => r.content as string);
    } catch {
      return [];
    }
  }
}

export const chatbotService = new ChatbotService();