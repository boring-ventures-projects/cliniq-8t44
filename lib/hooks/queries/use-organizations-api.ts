'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

interface Organization {
  id: string
  name: string
  slug: string
  email?: string
  phone?: string
  address?: string
  description?: string
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
  createdAt: string
  updatedAt: string
}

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

interface UpdateOrganizationData {
  name?: string
  slug?: string
  email?: string
  phone?: string
  address?: string
  description?: string
  status?: Organization['status']
}

const fetchOrganizations = async (): Promise<Organization[]> => {
  const response = await fetch('/api/organizations', {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = await response.json()
  return Array.isArray(data) ? data : []
}

const fetchOrganization = async (id: string): Promise<Organization> => {
  const response = await fetch(`/api/organizations/${id}`, {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  return response.json()
}

const createOrganization = async (orgData: CreateOrganizationData): Promise<Organization> => {
  const response = await fetch('/api/organizations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(orgData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  return response.json()
}

const updateOrganization = async ({ id, ...orgData }: UpdateOrganizationData & { id: string }): Promise<Organization> => {
  const response = await fetch(`/api/organizations/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(orgData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  return response.json()
}

const deleteOrganization = async (id: string): Promise<void> => {
  const response = await fetch(`/api/organizations/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }
}

// Hook para obtener todas las organizaciones
export function useOrganizationsAPI() {
  return useQuery({
    queryKey: ['organizations-api'],
    queryFn: fetchOrganizations,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook para obtener una organización específica
export function useOrganizationAPI(id: string | undefined) {
  return useQuery({
    queryKey: ['organization-api', id],
    queryFn: () => fetchOrganization(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook para crear organización
export function useCreateOrganizationAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createOrganization,
    onSuccess: (newOrganization) => {
      // Actualizar la lista de organizaciones
      queryClient.setQueryData(['organizations-api'], (oldOrganizations: Organization[] = []) => [
        ...oldOrganizations,
        newOrganization
      ])

      toast.success('Organización creada exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al crear la organización')
    },
  })
}

// Hook para actualizar organización
export function useUpdateOrganizationAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateOrganization,
    onSuccess: (updatedOrganization) => {
      // Actualizar la organización específica
      queryClient.setQueryData(['organization-api', updatedOrganization.id], updatedOrganization)

      // Actualizar la lista de organizaciones
      queryClient.setQueryData(['organizations-api'], (oldOrganizations: Organization[] = []) =>
        oldOrganizations.map(org => org.id === updatedOrganization.id ? updatedOrganization : org)
      )

      toast.success('Organización actualizada exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al actualizar la organización')
    },
  })
}

// Hook para eliminar organización
export function useDeleteOrganizationAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteOrganization,
    onSuccess: (_, deletedOrgId) => {
      // Remover organización de la lista
      queryClient.setQueryData(['organizations-api'], (oldOrganizations: Organization[] = []) =>
        oldOrganizations.filter(org => org.id !== deletedOrgId)
      )

      queryClient.removeQueries({ queryKey: ['organization-api', deletedOrgId] })

      toast.success('Organización eliminada exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al eliminar la organización')
    },
  })
}