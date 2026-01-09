import { BaseRepository } from './base.repository'
import type {
  Organization,
  OrganizationWithDetails,
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  PaginationParams,
  PaginatedResponse
} from '@/lib/types'

export class OrganizationRepository extends BaseRepository<
  OrganizationWithDetails,
  CreateOrganizationRequest,
  UpdateOrganizationRequest
> {
  protected modelName = 'organization'
  protected include = {
    users: true,
    doctors: true,
    patients: true,
    appointments: true,
    _count: {
      select: {
        users: true,
        doctors: true,
        patients: true,
        appointments: true
      }
    }
  }

  async create(data: CreateOrganizationRequest): Promise<OrganizationWithDetails> {
    const organization = await this.getModel().create({
      data: {
        ...data,
        slug: data.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-')
      },
      include: this.include
    })
    return organization as OrganizationWithDetails
  }

  async update(id: string, data: UpdateOrganizationRequest): Promise<OrganizationWithDetails> {
    const organization = await this.getModel().update({
      where: { id },
      data,
      include: this.include
    })
    return organization as OrganizationWithDetails
  }

  async findBySlug(slug: string): Promise<OrganizationWithDetails | null> {
    const organization = await this.getModel().findUnique({
      where: { slug },
      include: this.include
    })
    return organization as OrganizationWithDetails | null
  }

  async findByUserId(userId: string): Promise<OrganizationWithDetails | null> {
    const organization = await this.getModel().findFirst({
      where: {
        users: {
          some: { id: userId }
        }
      },
      include: this.include
    })
    return organization as OrganizationWithDetails | null
  }

  protected buildSearchFilter(search?: string): any {
    if (!search) return {}

    return {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } }
      ]
    }
  }

  async getStats(organizationId: string) {
    const stats = await this.getModel().findUnique({
      where: { id: organizationId },
      select: {
        _count: {
          select: {
            users: true,
            doctors: true,
            patients: true,
            appointments: true
          }
        }
      }
    })
    return stats?._count || { users: 0, doctors: 0, patients: 0, appointments: 0 }
  }
}

export const organizationRepository = new OrganizationRepository()