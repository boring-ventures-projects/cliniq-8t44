'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

interface Doctor {
  id: string
  name: string
  email: string
  specialization?: string
  organizationId: string
  organizationName?: string
  createdAt: string
  updatedAt: string
}

interface CreateDoctorData {
  name: string
  email: string
  specialization?: string
  organizationId: string
}

interface UpdateDoctorData {
  name?: string
  email?: string
  specialization?: string
}

const fetchDoctors = async (organizationId?: string): Promise<Doctor[]> => {
  const url = organizationId
    ? `/api/doctors?organizationId=${organizationId}`
    : '/api/doctors'

  const response = await fetch(url, {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = await response.json()
  return Array.isArray(data) ? data : []
}

const fetchDoctor = async (id: string): Promise<Doctor> => {
  const response = await fetch(`/api/doctors/${id}`, {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  return response.json()
}

const createDoctor = async (doctorData: CreateDoctorData): Promise<Doctor> => {
  const response = await fetch('/api/doctors', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(doctorData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  return response.json()
}

const updateDoctor = async ({ id, ...doctorData }: UpdateDoctorData & { id: string }): Promise<Doctor> => {
  const response = await fetch(`/api/doctors/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(doctorData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  return response.json()
}

const deleteDoctor = async (id: string): Promise<void> => {
  const response = await fetch(`/api/doctors/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }
}

// Hook para obtener doctores con filtros opcionales
export function useDoctorsAPI(organizationId?: string) {
  return useQuery({
    queryKey: ['doctors-api', organizationId],
    queryFn: () => fetchDoctors(organizationId),
    staleTime: 3 * 60 * 1000, // 3 minutes
  })
}

// Hook para obtener doctor específico
export function useDoctorAPI(id: string | undefined) {
  return useQuery({
    queryKey: ['doctor-api', id],
    queryFn: () => fetchDoctor(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook para crear doctor
export function useCreateDoctorAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createDoctor,
    onSuccess: (newDoctor) => {
      // Invalidar queries de doctors
      queryClient.invalidateQueries({ queryKey: ['doctors-api'] })

      toast.success('Doctor creado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al crear el doctor')
    },
  })
}

// Hook para actualizar doctor
export function useUpdateDoctorAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateDoctor,
    onSuccess: (updatedDoctor) => {
      // Actualizar doctor específico
      queryClient.setQueryData(['doctor-api', updatedDoctor.id], updatedDoctor)

      // Invalidar lista de doctors
      queryClient.invalidateQueries({ queryKey: ['doctors-api'] })

      toast.success('Doctor actualizado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al actualizar el doctor')
    },
  })
}

// Hook para eliminar doctor
export function useDeleteDoctorAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteDoctor,
    onSuccess: (_, deletedDoctorId) => {
      // Remover doctor
      queryClient.removeQueries({ queryKey: ['doctor-api', deletedDoctorId] })

      // Invalidar lista de doctors
      queryClient.invalidateQueries({ queryKey: ['doctors-api'] })

      toast.success('Doctor eliminado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al eliminar el doctor')
    },
  })
}