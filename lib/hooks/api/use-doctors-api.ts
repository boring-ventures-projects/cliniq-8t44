'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { DoctorWithSchedules, ApiResponse, PaginatedResponse } from '@/lib/types'

// Types for API requests
interface CreateDoctorData {
  name: string
  email?: string
  phone?: string
  specialization: string
  licenseNumber?: string
  organizationId?: string
}

interface UpdateDoctorData extends Partial<CreateDoctorData> {}

interface DoctorFilters {
  page?: number
  limit?: number
  search?: string
  specialization?: string
  organizationId?: string
}

// API functions
async function fetchDoctors(filters: DoctorFilters = {}): Promise<PaginatedResponse<DoctorWithSchedules>> {
  const searchParams = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value.toString())
    }
  })

  const response = await fetch(`/api/doctors?${searchParams}`)

  if (!response.ok) {
    throw new Error(`Failed to fetch doctors: ${response.status}`)
  }

  const result: ApiResponse<PaginatedResponse<DoctorWithSchedules>> = await response.json()

  if (!result.success || !result.data) {
    throw new Error(result.error || 'Failed to fetch doctors')
  }

  return result.data
}

async function fetchDoctor(id: string): Promise<DoctorWithSchedules> {
  const response = await fetch(`/api/doctors/${id}`)

  if (!response.ok) {
    throw new Error(`Failed to fetch doctor: ${response.status}`)
  }

  const result: ApiResponse<DoctorWithSchedules> = await response.json()

  if (!result.success || !result.data) {
    throw new Error(result.error || 'Failed to fetch doctor')
  }

  return result.data
}

async function createDoctor(data: CreateDoctorData): Promise<DoctorWithSchedules> {
  const response = await fetch('/api/doctors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to create doctor')
  }

  const result: ApiResponse<DoctorWithSchedules> = await response.json()

  if (!result.success || !result.data) {
    throw new Error(result.error || 'Failed to create doctor')
  }

  return result.data
}

async function updateDoctor(id: string, data: UpdateDoctorData): Promise<DoctorWithSchedules> {
  const response = await fetch(`/api/doctors/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to update doctor')
  }

  const result: ApiResponse<DoctorWithSchedules> = await response.json()

  if (!result.success || !result.data) {
    throw new Error(result.error || 'Failed to update doctor')
  }

  return result.data
}

async function deleteDoctor(id: string): Promise<void> {
  const response = await fetch(`/api/doctors/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to delete doctor')
  }
}

// React Query Hooks
export function useDoctors(filters: DoctorFilters = {}) {
  return useQuery({
    queryKey: ['doctors', filters],
    queryFn: () => fetchDoctors(filters),
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useDoctor(id: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['doctor', id],
    queryFn: () => fetchDoctor(id),
    enabled: !!id && enabled,
    staleTime: 60 * 1000, // 1 minute
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

export function useCreateDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createDoctor,
    onSuccess: (data) => {
      // Invalidate doctors list
      queryClient.invalidateQueries({ queryKey: ['doctors'] })

      // Update individual doctor cache
      queryClient.setQueryData(['doctor', data.id], data)

      toast.success('Doctor created successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to create doctor: ${error.message}`)
    },
  })
}

export function useUpdateDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDoctorData }) =>
      updateDoctor(id, data),
    onSuccess: (data, variables) => {
      // Invalidate doctors list
      queryClient.invalidateQueries({ queryKey: ['doctors'] })

      // Update individual doctor cache
      queryClient.setQueryData(['doctor', variables.id], data)

      toast.success('Doctor updated successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to update doctor: ${error.message}`)
    },
  })
}

export function useDeleteDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteDoctor,
    onSuccess: (_, id) => {
      // Invalidate doctors list
      queryClient.invalidateQueries({ queryKey: ['doctors'] })

      // Remove individual doctor from cache
      queryClient.removeQueries({ queryKey: ['doctor', id] })

      toast.success('Doctor deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete doctor: ${error.message}`)
    },
  })
}