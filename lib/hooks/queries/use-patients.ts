import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { patientRepository } from '@/lib/repositories/patient.repository'
import type {
  PatientWithAppointments,
  CreatePatientRequest,
  PatientFilters,
} from '@/lib/types'

const PATIENTS_KEY = 'patients'

export function usePatients(filters?: PatientFilters) {
  return useQuery({
    queryKey: [PATIENTS_KEY, filters],
    queryFn: () => patientRepository.findAll(filters),
  })
}

export function usePatient(id?: string) {
  return useQuery({
    queryKey: [PATIENTS_KEY, id],
    queryFn: () => patientRepository.findById(id!),
    enabled: !!id,
  })
}

export function usePatientByPhone(phone?: string) {
  return useQuery({
    queryKey: [PATIENTS_KEY, 'phone', phone],
    queryFn: () => patientRepository.findByPhone(phone!),
    enabled: !!phone,
  })
}

export function usePatientsByOrganization(organizationId?: string, filters?: PatientFilters) {
  return useQuery({
    queryKey: [PATIENTS_KEY, 'organization', organizationId, filters],
    queryFn: () => patientRepository.findByOrganization(organizationId!, filters),
    enabled: !!organizationId,
  })
}

export function useCreatePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreatePatientRequest) => patientRepository.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY] })
      queryClient.invalidateQueries({
        queryKey: [PATIENTS_KEY, 'organization', data.organizationId]
      })
    },
  })
}

export function useUpdatePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreatePatientRequest> }) =>
      patientRepository.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY] })
      queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY, variables.id] })
      if (data.organizationId) {
        queryClient.invalidateQueries({
          queryKey: [PATIENTS_KEY, 'organization', data.organizationId]
        })
      }
    },
  })
}

export function useDeletePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => patientRepository.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY] })
    },
  })
}

export function useFindOrCreatePatient() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      phone,
      organizationId,
      name
    }: {
      phone: string
      organizationId: string
      name?: string
    }) => patientRepository.findOrCreateByPhone(phone, organizationId, name),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY] })
      queryClient.invalidateQueries({
        queryKey: [PATIENTS_KEY, 'phone', data.phone]
      })
      queryClient.invalidateQueries({
        queryKey: [PATIENTS_KEY, 'organization', data.organizationId]
      })
    },
  })
}