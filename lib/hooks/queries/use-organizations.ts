import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { organizationRepository } from '@/lib/repositories/organization.repository'
import type {
  Organization,
  OrganizationWithDetails,
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  PaginationParams,
  PaginatedResponse
} from '@/lib/types'

const ORGANIZATIONS_KEY = 'organizations'

export function useOrganizations(params?: PaginationParams) {
  return useQuery({
    queryKey: [ORGANIZATIONS_KEY, params],
    queryFn: () => organizationRepository.findAll(params),
  })
}

export function useOrganization(id?: string) {
  return useQuery({
    queryKey: [ORGANIZATIONS_KEY, id],
    queryFn: () => organizationRepository.findById(id!),
    enabled: !!id,
  })
}

export function useOrganizationBySlug(slug?: string) {
  return useQuery({
    queryKey: [ORGANIZATIONS_KEY, 'slug', slug],
    queryFn: () => organizationRepository.findBySlug(slug!),
    enabled: !!slug,
  })
}

export function useOrganizationStats(organizationId?: string) {
  return useQuery({
    queryKey: [ORGANIZATIONS_KEY, 'stats', organizationId],
    queryFn: () => organizationRepository.getStats(organizationId!),
    enabled: !!organizationId,
  })
}

export function useCreateOrganization() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateOrganizationRequest) =>
      organizationRepository.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORGANIZATIONS_KEY] })
    },
  })
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrganizationRequest }) =>
      organizationRepository.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ORGANIZATIONS_KEY] })
      queryClient.invalidateQueries({ queryKey: [ORGANIZATIONS_KEY, variables.id] })
    },
  })
}

export function useDeleteOrganization() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => organizationRepository.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORGANIZATIONS_KEY] })
    },
  })
}