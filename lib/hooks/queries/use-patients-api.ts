'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

interface Patient {
  id: string
  name: string
  email?: string
  phone: string
  dateOfBirth?: string
  address?: string
  organizationId: string
  organizationName?: string
  createdAt: string
  updatedAt: string
}

interface PatientsResponse {
  success: boolean
  data: {
    items: Patient[]
    total: number
  }
  error?: string
}

interface CreatePatientData {
  name: string
  email?: string
  phone: string
  dateOfBirth?: string
  address?: string
  organizationId: string
}

interface UpdatePatientData {
  name?: string
  email?: string
  phone?: string
  dateOfBirth?: string
  address?: string
}

const fetchPatients = async (organizationId: string): Promise<Patient[]> => {
  const response = await fetch(`/api/patients?organizationId=${organizationId}`, {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data: PatientsResponse = await response.json()

  if (data.success) {
    return data.data.items || []
  }

  throw new Error(data.error || 'Failed to fetch patients')
}

const fetchPatient = async (id: string): Promise<Patient> => {
  const response = await fetch(`/api/patients/${id}`, {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = await response.json()

  if (data.success) {
    return data.data
  }

  throw new Error(data.error || 'Failed to fetch patient')
}

const createPatient = async (patientData: CreatePatientData): Promise<Patient> => {
  const response = await fetch('/api/patients', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(patientData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  const data = await response.json()

  if (data.success) {
    return data.data
  }

  throw new Error(data.error || 'Failed to create patient')
}

const updatePatient = async ({ id, ...patientData }: UpdatePatientData & { id: string }): Promise<Patient> => {
  const response = await fetch(`/api/patients/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(patientData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  const data = await response.json()

  if (data.success) {
    return data.data
  }

  throw new Error(data.error || 'Failed to update patient')
}

const deletePatient = async (id: string): Promise<void> => {
  const response = await fetch(`/api/patients/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  const data = await response.json()

  if (!data.success) {
    throw new Error(data.error || 'Failed to delete patient')
  }
}

// Hook para obtener pacientes por organización
export function usePatientsAPI(organizationId: string | undefined) {
  return useQuery({
    queryKey: ['patients-api', organizationId],
    queryFn: () => fetchPatients(organizationId!),
    enabled: !!organizationId,
    staleTime: 3 * 60 * 1000, // 3 minutes
  })
}

// Hook para obtener un paciente específico
export function usePatientAPI(id: string | undefined) {
  return useQuery({
    queryKey: ['patient-api', id],
    queryFn: () => fetchPatient(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook para crear paciente
export function useCreatePatientAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPatient,
    onSuccess: (newPatient) => {
      // Actualizar la lista de pacientes
      queryClient.setQueryData(['patients-api', newPatient.organizationId], (oldPatients: Patient[] = []) => [
        ...oldPatients,
        newPatient
      ])

      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['patients-api'] })

      toast.success('Paciente creado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al crear el paciente')
    },
  })
}

// Hook para actualizar paciente
export function useUpdatePatientAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updatePatient,
    onSuccess: (updatedPatient) => {
      // Actualizar el paciente específico
      queryClient.setQueryData(['patient-api', updatedPatient.id], updatedPatient)

      // Actualizar la lista de pacientes
      queryClient.setQueryData(['patients-api', updatedPatient.organizationId], (oldPatients: Patient[] = []) =>
        oldPatients.map(patient => patient.id === updatedPatient.id ? updatedPatient : patient)
      )

      toast.success('Paciente actualizado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al actualizar el paciente')
    },
  })
}

// Hook para eliminar paciente
export function useDeletePatientAPI() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deletePatient,
    onSuccess: (_, deletedPatientId) => {
      // Remover paciente de todas las listas
      queryClient.invalidateQueries({ queryKey: ['patients-api'] })
      queryClient.removeQueries({ queryKey: ['patient-api', deletedPatientId] })

      toast.success('Paciente eliminado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al eliminar el paciente')
    },
  })
}