import { prisma } from '@/lib/prisma';
import { AppointmentStatus, Prisma } from '@prisma/client';
import { addDays, startOfDay, endOfDay, isWithinInterval, parse, addMinutes } from 'date-fns';

export class AppointmentRepository {
  static async create(data: {
    patientId?: string;
    patientName?: string;
    patientEmail?: string;
    patientPhone?: string;
    doctorId: string;
    organizationId: string;
    scheduledAt: Date;
    duration?: number;
    reason?: string;
    serviceId?: string;
    notes?: string;
    source?: string;
  }) {
    // Check for conflicts
    const hasConflict = await this.checkTimeConflict(
      data.doctorId,
      data.scheduledAt,
      data.duration || 30
    );

    if (hasConflict) {
      throw new Error('Time slot is not available');
    }

    const createData: any = {
      ...(data.patientId ? { patientId: data.patientId } : {}),
      ...(data.patientName ? { patientName: data.patientName } : {}),
      ...(data.patientEmail ? { patientEmail: data.patientEmail } : {}),
      ...(data.patientPhone ? { patientPhone: data.patientPhone } : {}),
      doctorId: data.doctorId,
      organizationId: data.organizationId,
      scheduledAt: data.scheduledAt,
      duration: data.duration || 30,
      ...(data.reason ? { reason: data.reason } : {}),
      ...(data.serviceId ? { serviceId: data.serviceId } : {}),
      ...(data.notes ? { notes: data.notes } : {}),
      ...(data.source ? { source: data.source } : {}),
      status: AppointmentStatus.SCHEDULED,
    }

    return await prisma.appointment.create({
      data: createData,
      include: {
        patient: true,
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
          }
        },
        service: true,
      },
    });
  }

  static async checkTimeConflict(
    doctorId: string,
    scheduledAt: Date,
    duration: number
  ): Promise<boolean> {
    const appointmentEnd = addMinutes(scheduledAt, duration);

    const conflictingAppointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        status: {
          in: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED, AppointmentStatus.IN_PROGRESS],
        },
        AND: [
          {
            scheduledAt: {
              lt: appointmentEnd,
            },
          },
          {
            scheduledAt: {
              gte: new Date(scheduledAt.getTime() - duration * 60000),
            },
          },
        ],
      },
    });

    return conflictingAppointments.length > 0;
  }

  static async findById(id: string) {
    return await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: {
          include: {
            organization: true,
          },
        },
        service: true,
      },
    });
  }

  static async findByOrganization(
    organizationId: string,
    params?: {
      status?: AppointmentStatus;
      doctorId?: string;
      patientId?: string;
      startDate?: Date;
      endDate?: Date;
      limit?: number;
    }
  ) {
    const where: Prisma.AppointmentWhereInput = {
      organizationId,
      ...(params?.status && { status: params.status }),
      ...(params?.doctorId && { doctorId: params.doctorId }),
      ...(params?.patientId && { patientId: params.patientId }),
      ...(params?.startDate && params?.endDate && {
        scheduledAt: {
          gte: params.startDate,
          lte: params.endDate,
        },
      }),
    };

    return await prisma.appointment.findMany({
      where,
      include: {
        patient: true,
        doctor: true,
        service: true,
      },
      orderBy: {
        scheduledAt: 'asc',
      },
      ...(params?.limit && { take: params.limit }),
    });
  }

  static async findByDoctor(
    doctorId: string,
    params?: {
      status?: AppointmentStatus;
      startDate?: Date;
      endDate?: Date;
    }
  ) {
    return await prisma.appointment.findMany({
      where: {
        doctorId,
        ...(params?.status && { status: params.status }),
        ...(params?.startDate && params?.endDate && {
          scheduledAt: {
            gte: params.startDate,
            lte: params.endDate,
          },
        }),
      },
      include: {
        patient: true,
        service: true,
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });
  }

  static async updateStatus(id: string, status: AppointmentStatus) {
    return await prisma.appointment.update({
      where: { id },
      data: { status },
      include: {
        patient: true,
        doctor: true,
      },
    });
  }

  static async update(id: string, data: Partial<Prisma.AppointmentUpdateInput>) {
    return await prisma.appointment.update({
      where: { id },
      data,
      include: {
        patient: true,
        doctor: true,
        service: true,
      },
    });
  }

  static async cancel(id: string, reason?: string) {
    return await prisma.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.CANCELLED,
        notes: reason ? `Cancelado: ${reason}` : 'Cancelado',
      },
    });
  }

  static async getAvailableSlots(
    doctorId: string,
    date: Date,
    duration: number = 30
  ) {
    // Get doctor's schedule for the day
    const dayOfWeek = date.getDay();
    const schedules = await prisma.doctorSchedule.findMany({
      where: {
        doctorId,
        dayOfWeek,
        isActive: true,
      },
    });

    if (schedules.length === 0) return [];

    // Check for schedule overrides
    const override = await prisma.scheduleOverride.findFirst({
      where: {
        doctorId,
        date: startOfDay(date),
      },
    });

    if (override?.type === 'UNAVAILABLE') return [];

    // Get existing appointments for the day
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        scheduledAt: {
          gte: startOfDay(date),
          lte: endOfDay(date),
        },
        status: {
          notIn: [AppointmentStatus.CANCELLED],
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });

    const slots: Date[] = [];

    for (const schedule of schedules) {
      const startTime = parse(schedule.startTime, 'HH:mm', date);
      const endTime = parse(schedule.endTime, 'HH:mm', date);

      let currentSlot = startTime;

      while (currentSlot < endTime) {
        const slotEnd = addMinutes(currentSlot, duration);

        // Check if slot conflicts with existing appointments
        const hasConflict = appointments.some((apt) => {
          const aptEnd = addMinutes(apt.scheduledAt, apt.duration);
          return isWithinInterval(currentSlot, {
            start: apt.scheduledAt,
            end: aptEnd,
          }) || isWithinInterval(apt.scheduledAt, {
            start: currentSlot,
            end: slotEnd,
          });
        });

        if (!hasConflict && slotEnd <= endTime) {
          slots.push(new Date(currentSlot));
        }

        currentSlot = slotEnd;
      }
    }

    return slots;
  }

  static async getStats(organizationId?: string, doctorId?: string) {
    const where: Prisma.AppointmentWhereInput = {
      ...(organizationId && { organizationId }),
      ...(doctorId && { doctorId }),
    };

    const [total, scheduled, confirmed, completed, cancelled] = await Promise.all([
      prisma.appointment.count({ where }),
      prisma.appointment.count({
        where: { ...where, status: AppointmentStatus.SCHEDULED },
      }),
      prisma.appointment.count({
        where: { ...where, status: AppointmentStatus.CONFIRMED },
      }),
      prisma.appointment.count({
        where: { ...where, status: AppointmentStatus.COMPLETED },
      }),
      prisma.appointment.count({
        where: { ...where, status: AppointmentStatus.CANCELLED },
      }),
    ]);

    return {
      total,
      scheduled,
      confirmed,
      completed,
      cancelled,
      noShow: total - scheduled - confirmed - completed - cancelled,
    };
  }
}