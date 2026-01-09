import { BaseRepository } from './base.repository'
import type {
  Doctor,
  DoctorWithSchedules,
  CreateDoctorRequest,
  DoctorFilters,
  PaginatedResponse
} from '@/lib/types'

export class DoctorRepository extends BaseRepository<
  DoctorWithSchedules,
  CreateDoctorRequest,
  Partial<CreateDoctorRequest>
> {
  protected modelName = 'doctor'
  protected include = {
    schedules: true,
    organization: true,
    user: true,
    _count: {
      select: {
        appointments: true
      }
    }
  }

  async create(data: CreateDoctorRequest): Promise<DoctorWithSchedules> {
    try {
      const doctor = await this.getModel().create({
        data,
        include: this.include
      })
      return doctor as DoctorWithSchedules
    } catch (error: any) {
      // Handle Prisma unique constraint error
      if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
        throw new Error(`Ya existe un doctor con el email ${data.email}`)
      }
      throw error
    }
  }

  async update(id: string, data: Partial<CreateDoctorRequest>): Promise<DoctorWithSchedules> {
    try {
      const doctor = await this.getModel().update({
        where: { id },
        data,
        include: this.include
      })
      return doctor as DoctorWithSchedules
    } catch (error: any) {
      // Handle Prisma unique constraint error
      if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
        throw new Error(`Ya existe un doctor con el email ${data.email}`)
      }
      throw error
    }
  }

  async findByOrganization(
    organizationId: string,
    filters: DoctorFilters = {}
  ): Promise<PaginatedResponse<DoctorWithSchedules>> {
    const { page = 1, limit = 10, search, specialization } = filters
    const skip = (page - 1) * limit

    const where: any = { organizationId }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { specialization: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (specialization) {
      where.specialization = { contains: specialization, mode: 'insensitive' }
    }

    const [data, total] = await Promise.all([
      this.getModel().findMany({
        where,
        orderBy: { name: 'asc' },
        skip,
        take: limit,
        include: this.include
      }),
      this.getModel().count({ where })
    ])

    return {
      data: data as DoctorWithSchedules[],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  async findAvailableDoctors(
    organizationId: string,
    date: Date,
    duration: number = 30
  ): Promise<DoctorWithSchedules[]> {
    const dayOfWeek = date.getDay()
    const timeString = date.toTimeString().substring(0, 5)

    const doctors = await this.getModel().findMany({
      where: {
        organizationId,
        schedules: {
          some: {
            dayOfWeek,
            startTime: { lte: timeString },
            endTime: { gte: timeString },
            isActive: true
          }
        }
      },
      include: this.include
    })

    return doctors as DoctorWithSchedules[]
  }

  async createSchedule(doctorId: string, scheduleData: {
    dayOfWeek: number
    startTime: string
    endTime: string
  }) {
    return await this.getModel().update({
      where: { id: doctorId },
      data: {
        schedules: {
          create: scheduleData
        }
      },
      include: this.include
    })
  }

  async updateSchedule(scheduleId: string, scheduleData: {
    startTime?: string
    endTime?: string
    isActive?: boolean
  }) {
    const prisma = this.getModel()._prisma || this.getModel()
    return await prisma.doctorSchedule.update({
      where: { id: scheduleId },
      data: scheduleData
    })
  }

  protected buildSearchFilter(search?: string): any {
    if (!search) return {}

    return {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { specialization: { contains: search, mode: 'insensitive' } }
      ]
    }
  }
}

export const doctorRepository = new DoctorRepository()