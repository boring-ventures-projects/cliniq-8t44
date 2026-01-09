'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Organization, ApiResponse } from '@/lib/types'

// Types for API requests
interface CreateOrganizationData {
  name: string
  slug: string
  email?: string
  phone?: string
  address?: string
  description?: string
  adminEmail?: string
  adminName?: string
  adminPassword?: string
}

interface UpdateOrganizationData extends Partial<Omit<CreateOrganizationData, 'adminEmail' | 'adminName' | 'adminPassword'>> {}

// API functions
async function fetchOrganizations(): Promise<Organization[]> {
  const response = await fetch('/api/organizations')

  if (!response.ok) {
    throw new Error(`Failed to fetch organizations: ${response.status}`)
  }

  const organizations = await response.json()
  return organizations
}

async function fetchOrganization(id: string): Promise<Organization> {
  const response = await fetch(`/api/organizations/${id}`)

  if (!response.ok) {
    throw new Error(`Failed to fetch organization: ${response.status}`)
  }

  const organization = await response.json()
  return organization
}

async function createOrganization(data: CreateOrganizationData): Promise<Organization> {
  const response = await fetch('/api/organizations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to create organization')
  }

  const organization = await response.json()
  return organization
}

async function updateOrganization(id: string, data: UpdateOrganizationData): Promise<Organization> {
  const response = await fetch(`/api/organizations/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to update organization')
  }

  const organization = await response.json()
  return organization
}

async function deleteOrganization(id: string): Promise<void> {
  const response = await fetch(`/api/organizations/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to delete organization')
  }
}

// React Query Hooks
export function useOrganizations() {
  return useQuery({
    queryKey: ['organizations'],
    queryFn: fetchOrganizations,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

export function useOrganization(id: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['organization', id],
    queryFn: () => fetchOrganization(id),
    enabled: !!id && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

export function useCreateOrganization() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createOrganization,
    onSuccess: (data) => {
      // Invalidate organizations list
      queryClient.invalidateQueries({ queryKey: ['organizations'] })

      // Update individual organization cache
      queryClient.setQueryData(['organization', data.id], data)

      // Invalidate current user since they might now have an organization
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })

      toast.success('Organization created successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to create organization: ${error.message}`)
    },
  })
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrganizationData }) =>
      updateOrganization(id, data),
    onSuccess: (data, variables) => {
      // Invalidate organizations list
      queryClient.invalidateQueries({ queryKey: ['organizations'] })

      // Update individual organization cache
      queryClient.setQueryData(['organization', variables.id], data)

      toast.success('Organization updated successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to update organization: ${error.message}`)
    },
  })
}

export function useDeleteOrganization() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteOrganization,
    onSuccess: (_, id) => {
      // Invalidate organizations list
      queryClient.invalidateQueries({ queryKey: ['organizations'] })

      // Remove individual organization from cache
      queryClient.removeQueries({ queryKey: ['organization', id] })

      toast.success('Organization deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete organization: ${error.message}`)
    },
  })
}