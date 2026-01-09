import { prisma } from '@/lib/prisma'
import type { PaginationParams, PaginatedResponse } from '@/lib/types'

export interface IBaseRepository<T, CreateInput, UpdateInput> {
  findById(id: string): Promise<T | null>
  findAll(params?: PaginationParams): Promise<PaginatedResponse<T>>
  create(data: CreateInput): Promise<T>
  update(id: string, data: UpdateInput): Promise<T>
  delete(id: string): Promise<boolean>
}

export abstract class BaseRepository<T, CreateInput, UpdateInput>
  implements IBaseRepository<T, CreateInput, UpdateInput> {

  protected abstract modelName: string
  protected abstract include?: any

  async findById(id: string): Promise<T | null> {
    const model = this.getModel()
    return await model.findUnique({
      where: { id },
      include: this.include
    }) as T | null
  }

  async findAll(params: PaginationParams = {}): Promise<PaginatedResponse<T>> {
    const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc' } = params
    const skip = (page - 1) * limit

    const model = this.getModel()
    const where = this.buildSearchFilter(search)
    const orderBy = { [sortBy]: sortOrder }

    const [data, total] = await Promise.all([
      model.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: this.include
      }),
      model.count({ where })
    ])

    return {
      data: data as T[],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  abstract create(data: CreateInput): Promise<T>
  abstract update(id: string, data: UpdateInput): Promise<T>

  async delete(id: string): Promise<boolean> {
    try {
      const model = this.getModel()
      await model.delete({ where: { id } })
      return true
    } catch (error) {
      return false
    }
  }

  protected getModel() {
    return (prisma as any)[this.modelName]
  }

  protected buildSearchFilter(search?: string): any {
    return search ? {} : {}
  }
}