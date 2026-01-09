import { BaseRepository } from './base.repository'
import type {
  Appointment,
  AppointmentWithDetails,
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  AppointmentFilters,
  PaginatedResponse,
  AppointmentStatus
} from '@/lib/types'

export class AppointmentRepository extends BaseRepository<
  AppointmentWithDetails,
  CreateAppointmentRequest,
  UpdateAppointmentRequest
> {
  protected modelName = 'appointment'
  protected include = {
    patient: true,
    doctor: {
      include: {
        schedules: true
      }
    },
    organization: true,
    service: true
  }

  async create(data: CreateAppointmentRequest): Promise<AppointmentWithDetails> {
    const appointment = await this.getModel().create({
      data: {
        ...data,
        scheduledAt: new Date(data.scheduledAt),
        duration: data.duration || 30
      },
      include: this.include
    })
    return appointment as AppointmentWithDetails
  }

  async update(id: string, data: UpdateAppointmentRequest): Promise<AppointmentWithDetails> {
    const updateData = {
      ...data,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined
    }

    const appointment = await this.getModel().update({
      where: { id },
      data: updateData,
      include: this.include
    })
    return appointment as AppointmentWithDetails
  }

  async findByFilters(filters: AppointmentFilters): Promise<PaginatedResponse<AppointmentWithDetails>> {
    const {
      page = 1,
      limit = 10,
      doctorId,
      patientId,
      status,
      dateFrom,
      dateTo,
      search
    } = filters

    const skip = (page - 1) * limit
    const where: any = {}

    if (doctorId) where.doctorId = doctorId
    if (patientId) where.patientId = patientId
    if (status) where.status = status

    if (dateFrom || dateTo) {
      where.scheduledAt = {}
      if (dateFrom) where.scheduledAt.gte = new Date(dateFrom)
      if (dateTo) where.scheduledAt.lte = new Date(dateTo)
    }

    if (search) {
      where.OR = [
        { notes: { contains: search, mode: 'insensitive' } },
        { patient: { name: { contains: search, mode: 'insensitive' } } },
        { doctor: { name: { contains: search, mode: 'insensitive' } } }
      ]
    }

    const [data, total] = await Promise.all([
      this.getModel().findMany({
        where,
        orderBy: { scheduledAt: 'desc' },
        skip,
        take: limit,
        include: this.include
      }),
      this.getModel().count({ where })
    ])

    return {
      data: data as AppointmentWithDetails[],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  async findByOrganization(
    organizationId: string,
    filters: AppointmentFilters = {}
  ): Promise<PaginatedResponse<AppointmentWithDetails>> {
    return this.findByFilters({
      ...filters,
      // Add organizationId to where clause
    })
  }

  async findByDoctorAndDate(
    doctorId: string,
    date: Date
  ): Promise<AppointmentWithDetails[]> {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    const appointments = await this.getModel().findMany({
      where: {
        doctorId,
        scheduledAt: {
          gte: startOfDay,
          lte: endOfDay
        },
        status: {
          not: 'CANCELLED'
        }
      },
      orderBy: { scheduledAt: 'asc' },
      include: this.include
    })

    return appointments as AppointmentWithDetails[]
  }

  async checkAvailability(
    doctorId: string,
    scheduledAt: Date,
    duration: number = 30,
    excludeAppointmentId?: string
  ): Promise<boolean> {
    const endTime = new Date(scheduledAt.getTime() + duration * 60000)

    const where: any = {
      doctorId,
      status: {
        notIn: ['CANCELLED', 'NO_SHOW']
      },
      OR: [
        {
          AND: [
            { scheduledAt: { lte: scheduledAt } },
            {
              scheduledAt: {
                gte: new Date(scheduledAt.getTime() - 60 * 60000) // 1 hour before
              }
            }
          ]
        },
        {
          AND: [
            { scheduledAt: { gte: scheduledAt } },
            { scheduledAt: { lt: endTime } }
          ]
        }
      ]
    }

    if (excludeAppointmentId) {
      where.id = { not: excludeAppointmentId }
    }

    const conflictingAppointment = await this.getModel().findFirst({
      where
    })

    return !conflictingAppointment
  }

  async getUpcomingAppointments(
    organizationId: string,
    limit: number = 10
  ): Promise<AppointmentWithDetails[]> {
    const now = new Date()

    const appointments = await this.getModel().findMany({
      where: {
        organizationId,
        scheduledAt: { gte: now },
        status: {
          in: ['SCHEDULED', 'CONFIRMED']
        }
      },
      orderBy: { scheduledAt: 'asc' },
      take: limit,
      include: this.include
    })

    return appointments as AppointmentWithDetails[]
  }

  async updateStatus(id: string, status: AppointmentStatus): Promise<AppointmentWithDetails> {
    return this.update(id, { status })
  }

  protected buildSearchFilter(search?: string): any {
    if (!search) return {}

    return {
      OR: [
        { notes: { contains: search, mode: 'insensitive' } },
        { patient: { name: { contains: search, mode: 'insensitive' } } },
        { doctor: { name: { contains: search, mode: 'insensitive' } } }
      ]
    }
  }
}

export const appointmentRepository = new AppointmentRepository()