'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export interface Appointment {
  id: string
  patientName: string
  patientEmail?: string | null
  patientPhone?: string | null
  scheduledAt: Date
  duration: number
  reason?: string | null
  status: 'SCHEDULED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'
  notes?: string | null
  doctorId: string
  patientId?: string | null
  organizationId: string
  createdAt: Date
  updatedAt: Date
  doctor?: {
    id: string
    name: string
    specialization: string
  }
  patient?: {
    id: string
    name: string
    email?: string | null
    phone?: string | null
  } | null
}

export interface CreateAppointmentRequest {
  patientName: string
  patientEmail?: string
  patientPhone?: string
  scheduledAt: Date
  duration?: number
  reason?: string
  patientId?: string
}

export interface UpdateAppointmentRequest extends Partial<CreateAppointmentRequest> {
  status?: 'SCHEDULED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'
  notes?: string
}

export interface AppointmentsResponse {
  appointments: Appointment[]
  total: number
}

// Fetch appointments for the current doctor
async function fetchDoctorAppointments(): Promise<AppointmentsResponse> {
  const response = await fetch('/api/appointments?role=doctor')

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch appointments')
  }

  return response.json()
}

// Fetch single appointment
async function fetchAppointment(id: string): Promise<Appointment> {
  const response = await fetch(`/api/appointments/${id}`)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch appointment')
  }

  return response.json()
}

// Create new appointment
async function createAppointment(data: CreateAppointmentRequest): Promise<Appointment> {
  const response = await fetch('/api/appointments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to create appointment')
  }

  return response.json()
}

// Update appointment
async function updateAppointment({ id, data }: { id: string; data: UpdateAppointmentRequest }): Promise<Appointment> {
  const response = await fetch(`/api/appointments/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to update appointment')
  }

  return response.json()
}

// Delete appointment
async function deleteAppointment(id: string): Promise<void> {
  const response = await fetch(`/api/appointments/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to delete appointment')
  }
}

// Hooks
export function useDoctorAppointments() {
  return useQuery({
    queryKey: ['appointments', 'doctor'],
    queryFn: fetchDoctorAppointments,
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useAppointment(id: string) {
  return useQuery({
    queryKey: ['appointment', id],
    queryFn: () => fetchAppointment(id),
    enabled: !!id,
    staleTime: 1 * 60 * 1000, // 1 minute
  })
}

export function useCreateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAppointment,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.setQueryData(['appointment', data.id], data)
      toast.success('Appointment created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create appointment')
    },
  })
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateAppointment,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.setQueryData(['appointment', data.id], data)
      toast.success('Appointment updated successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update appointment')
    },
  })
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAppointment,
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.removeQueries({ queryKey: ['appointment', deletedId] })
      toast.success('Appointment deleted successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete appointment')
    },
  })
}