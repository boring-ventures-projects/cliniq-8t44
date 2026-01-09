'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  organizationId: string
  scheduledAt: string
  duration: number
  status: 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  notes?: string
  createdAt: string
  updatedAt: string
  patient?: {
    id: string
    name: string
    phone: string
    email?: string
  }
  doctor?: {
    id: string
    name: string
    specialization?: string
  }
}

interface CreateAppointmentData {
  patientId: string
  doctorId: string
  organizationId: string
  scheduledAt: string
  duration: number
  notes?: string
}

interface UpdateAppointmentData {
  scheduledAt?: string
  duration?: number
  status?: Appointment['status']
  notes?: string
}

const fetchAppointments = async (filters?: Record<string, string>): Promise<Appointment[]> => {
  const searchParams = new URLSearchParams(filters)
  const response = await fetch(`/api/appointments?${searchParams}`, {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = await response.json()
  // The API returns { appointments, total }, so we need to extract appointments
  return Array.isArray(data) ? data : (data.appointments || [])
}

const fetchAppointment = async (id: string): Promise<Appointment> => {
  const response = await fetch(`/api/appointments/${id}`, {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  return response.json()
}

const createAppointment = async (appointmentData: CreateAppointmentData): Promise<Appointment> => {
  const response = await fetch('/api/appointments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(appointmentData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  return response.json()
}

const updateAppointment = async ({ id, ...appointmentData }: UpdateAppointmentData & { id: string }): Promise<Appointment> => {
  const response = await fetch(`/api/appointments/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(appointmentData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  return response.json()
}

const cancelAppointment = async (id: string): Promise<Appointment> => {
  const response = await fetch(`/api/appointments/${id}/cancel`, {
    method: 'PUT',
    credentials: 'include',
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  return response.json()
}

const deleteAppointment = async (id: string): Promise<void> => {
  const response = await fetch(`/api/appointments/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }
}

// Hook para obtener appointments con filtros
export function useAppointmentsAPI(filters?: Record<string, string>) {
  return useQuery({
    queryKey: ['appointments-api', filters],
    queryFn: () => fetchAppointments(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Hook para obtener appointment específico
export function useAppointmentAPI(id: string | undefined) {
  return useQuery({
    queryKey: ['appointment-api', id],
    queryFn: () => fetchAppointment(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook para crear appointment
export function useCreateAppointmentAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAppointment,
    onSuccess: (newAppointment) => {
      // Invalidar queries de appointments
      queryClient.invalidateQueries({ queryKey: ['appointments-api'] })

      toast.success('Cita creada exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al crear la cita')
    },
  })
}

// Hook para actualizar appointment
export function useUpdateAppointmentAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateAppointment,
    onSuccess: (updatedAppointment) => {
      // Actualizar appointment específico
      queryClient.setQueryData(['appointment-api', updatedAppointment.id], updatedAppointment)

      // Invalidar lista de appointments
      queryClient.invalidateQueries({ queryKey: ['appointments-api'] })

      toast.success('Cita actualizada exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al actualizar la cita')
    },
  })
}

// Hook para cancelar appointment
export function useCancelAppointmentAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelAppointment,
    onSuccess: (cancelledAppointment) => {
      // Actualizar appointment específico
      queryClient.setQueryData(['appointment-api', cancelledAppointment.id], cancelledAppointment)

      // Invalidar lista de appointments
      queryClient.invalidateQueries({ queryKey: ['appointments-api'] })

      toast.success('Cita cancelada exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al cancelar la cita')
    },
  })
}

// Hook para eliminar appointment
export function useDeleteAppointmentAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAppointment,
    onSuccess: (_, deletedAppointmentId) => {
      // Remover appointment
      queryClient.removeQueries({ queryKey: ['appointment-api', deletedAppointmentId] })

      // Invalidar lista de appointments
      queryClient.invalidateQueries({ queryKey: ['appointments-api'] })

      toast.success('Cita eliminada exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al eliminar la cita')
    },
  })
}