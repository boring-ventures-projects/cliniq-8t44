import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { doctorRepository } from '@/lib/repositories/doctor.repository'
import type {
  DoctorWithSchedules,
  CreateDoctorRequest,
  DoctorFilters,
} from '@/lib/types'

const DOCTORS_KEY = 'doctors'

export function useDoctors(filters?: DoctorFilters) {
  return useQuery({
    queryKey: [DOCTORS_KEY, filters],
    queryFn: () => doctorRepository.findAll(filters),
  })
}

export function useDoctor(id?: string) {
  return useQuery({
    queryKey: [DOCTORS_KEY, id],
    queryFn: () => doctorRepository.findById(id!),
    enabled: !!id,
  })
}

export function useDoctorsByOrganization(organizationId?: string, filters?: DoctorFilters) {
  return useQuery({
    queryKey: [DOCTORS_KEY, 'organization', organizationId, filters],
    queryFn: () => doctorRepository.findByOrganization(organizationId!, filters),
    enabled: !!organizationId,
  })
}

export function useAvailableDoctors(
  organizationId?: string,
  date?: Date,
  duration?: number
) {
  return useQuery({
    queryKey: [DOCTORS_KEY, 'available', organizationId, date, duration],
    queryFn: () =>
      doctorRepository.findAvailableDoctors(organizationId!, date!, duration),
    enabled: !!organizationId && !!date,
  })
}

export function useCreateDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateDoctorRequest) => doctorRepository.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [DOCTORS_KEY] })
      queryClient.invalidateQueries({
        queryKey: [DOCTORS_KEY, 'organization', data.organizationId]
      })
    },
  })
}

export function useUpdateDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateDoctorRequest> }) =>
      doctorRepository.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [DOCTORS_KEY] })
      queryClient.invalidateQueries({ queryKey: [DOCTORS_KEY, variables.id] })
      if (data.organizationId) {
        queryClient.invalidateQueries({
          queryKey: [DOCTORS_KEY, 'organization', data.organizationId]
        })
      }
    },
  })
}

export function useDeleteDoctor() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => doctorRepository.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DOCTORS_KEY] })
    },
  })
}

export function useCreateDoctorSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      doctorId,
      scheduleData
    }: {
      doctorId: string
      scheduleData: {
        dayOfWeek: number
        startTime: string
        endTime: string
      }
    }) => doctorRepository.createSchedule(doctorId, scheduleData),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [DOCTORS_KEY, variables.doctorId] })
    },
  })
}

export function useUpdateDoctorSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      scheduleId,
      scheduleData
    }: {
      scheduleId: string
      scheduleData: {
        startTime?: string
        endTime?: string
        isActive?: boolean
      }
    }) => doctorRepository.updateSchedule(scheduleId, scheduleData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DOCTORS_KEY] })
    },
  })
}