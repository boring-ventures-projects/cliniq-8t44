import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { appointmentRepository } from '@/lib/repositories/appointment.repository'
import type {
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  AppointmentFilters,
  AppointmentStatus,
} from '@/lib/types'

const APPOINTMENTS_KEY = 'appointments'

export function useAppointments(filters?: AppointmentFilters) {
  return useQuery({
    queryKey: [APPOINTMENTS_KEY, filters],
    queryFn: () => appointmentRepository.findByFilters(filters || {}),
  })
}

export function useAppointment(id?: string) {
  return useQuery({
    queryKey: [APPOINTMENTS_KEY, id],
    queryFn: () => appointmentRepository.findById(id!),
    enabled: !!id,
  })
}

export function useAppointmentsByOrganization(
  organizationId?: string,
  filters?: AppointmentFilters
) {
  return useQuery({
    queryKey: [APPOINTMENTS_KEY, 'organization', organizationId, filters],
    queryFn: () =>
      appointmentRepository.findByOrganization(organizationId!, filters),
    enabled: !!organizationId,
  })
}

export function useAppointmentsByDoctorAndDate(doctorId?: string, date?: Date) {
  return useQuery({
    queryKey: [APPOINTMENTS_KEY, 'doctor-date', doctorId, date],
    queryFn: () => appointmentRepository.findByDoctorAndDate(doctorId!, date!),
    enabled: !!doctorId && !!date,
  })
}

export function useUpcomingAppointments(organizationId?: string, limit?: number) {
  return useQuery({
    queryKey: [APPOINTMENTS_KEY, 'upcoming', organizationId, limit],
    queryFn: () =>
      appointmentRepository.getUpcomingAppointments(organizationId!, limit),
    enabled: !!organizationId,
  })
}

export function useCheckAppointmentAvailability() {
  return useMutation({
    mutationFn: ({
      doctorId,
      scheduledAt,
      duration,
      excludeAppointmentId
    }: {
      doctorId: string
      scheduledAt: Date
      duration?: number
      excludeAppointmentId?: string
    }) =>
      appointmentRepository.checkAvailability(
        doctorId,
        scheduledAt,
        duration,
        excludeAppointmentId
      ),
  })
}

export function useCreateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateAppointmentRequest) =>
      appointmentRepository.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_KEY] })
      queryClient.invalidateQueries({
        queryKey: [APPOINTMENTS_KEY, 'organization', data.organizationId]
      })
      queryClient.invalidateQueries({
        queryKey: [APPOINTMENTS_KEY, 'doctor-date', data.doctorId]
      })
      queryClient.invalidateQueries({
        queryKey: [APPOINTMENTS_KEY, 'upcoming', data.organizationId]
      })
    },
  })
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      data
    }: {
      id: string
      data: UpdateAppointmentRequest
    }) => appointmentRepository.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_KEY] })
      queryClient.invalidateQueries({
        queryKey: [APPOINTMENTS_KEY, variables.id]
      })
      if (data.organizationId) {
        queryClient.invalidateQueries({
          queryKey: [APPOINTMENTS_KEY, 'organization', data.organizationId]
        })
      }
      if (data.doctorId) {
        queryClient.invalidateQueries({
          queryKey: [APPOINTMENTS_KEY, 'doctor-date', data.doctorId]
        })
      }
    },
  })
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentRepository.updateStatus(id, status),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_KEY] })
      queryClient.invalidateQueries({
        queryKey: [APPOINTMENTS_KEY, variables.id]
      })
      if (data.organizationId) {
        queryClient.invalidateQueries({
          queryKey: [APPOINTMENTS_KEY, 'organization', data.organizationId]
        })
        queryClient.invalidateQueries({
          queryKey: [APPOINTMENTS_KEY, 'upcoming', data.organizationId]
        })
      }
    },
  })
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => appointmentRepository.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_KEY] })
    },
  })
}