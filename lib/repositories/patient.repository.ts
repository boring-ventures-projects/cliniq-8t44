import { BaseRepository } from './base.repository'
import type {
  Patient,
  PatientWithAppointments,
  CreatePatientRequest,
  PatientFilters,
  PaginatedResponse
} from '@/lib/types'

export class PatientRepository extends BaseRepository<
  PatientWithAppointments,
  CreatePatientRequest,
  Partial<CreatePatientRequest>
> {
  protected modelName = 'patient'
  protected include = {
    appointments: {
      include: {
        doctor: true,
        service: true
      },
      orderBy: {
        scheduledAt: 'desc'
      }
    },
    organization: true
  }

  async create(data: CreatePatientRequest): Promise<PatientWithAppointments> {
    const patient = await this.getModel().create({
      data: {
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null
      },
      include: this.include
    })
    return patient as PatientWithAppointments
  }

  async update(id: string, data: Partial<CreatePatientRequest>): Promise<PatientWithAppointments> {
    const updateData = {
      ...data,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined
    }

    const patient = await this.getModel().update({
      where: { id },
      data: updateData,
      include: this.include
    })
    return patient as PatientWithAppointments
  }

  async findByPhone(phone: string): Promise<PatientWithAppointments | null> {
    const patient = await this.getModel().findUnique({
      where: { phone },
      include: this.include
    })
    return patient as PatientWithAppointments | null
  }

  async findByOrganization(
    organizationId: string,
    filters: PatientFilters = {}
  ): Promise<PaginatedResponse<PatientWithAppointments>> {
    const { page = 1, limit = 10, search } = filters
    const skip = (page - 1) * limit

    const where: any = { organizationId }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ]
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
      data: data as PatientWithAppointments[],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  async findOrCreateByPhone(
    phone: string,
    organizationId: string,
    name?: string
  ): Promise<PatientWithAppointments> {
    let patient = await this.findByPhone(phone)

    if (!patient) {
      patient = await this.create({
        phone,
        name: name || `Paciente ${phone}`,
        organizationId
      })
    }

    return patient
  }

  protected buildSearchFilter(search?: string): any {
    if (!search) return {}

    return {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ]
    }
  }
}

export const patientRepository = new PatientRepository()