'use client'

import { useState, useEffect, useCallback } from 'react'
import type { DoctorWithSchedules, DoctorFilters, PaginatedResponse, ApiResponse } from '@/lib/types'

export function useDoctors(filters: DoctorFilters = {}) {
  const [doctors, setDoctors] = useState<DoctorWithSchedules[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })

  const fetchDoctors = useCallback(async () => {
    try {
      setLoading(true)
      const searchParams = new URLSearchParams()

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.append(key, value.toString())
        }
      })

      const response = await fetch(`/api/doctors?${searchParams}`)
      const result: ApiResponse<PaginatedResponse<DoctorWithSchedules>> = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch doctors')
      }

      setDoctors(result.data?.data || [])
      setPagination(prev => result.data?.pagination || prev)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setDoctors([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchDoctors()
  }, [fetchDoctors])

  const createDoctor = async (doctorData: {
    name: string
    email?: string
    phone?: string
    specialization: string
    licenseNumber?: string
    organizationId: string
  }) => {
    try {
      const response = await fetch('/api/doctors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(doctorData),
      })

      const result: ApiResponse<DoctorWithSchedules> = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to create doctor')
      }

      // Refresh doctors list
      await fetchDoctors()
      return result.data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create doctor')
    }
  }

  const updateDoctor = async (id: string, doctorData: Partial<{
    name: string
    email?: string
    phone?: string
    specialization: string
    licenseNumber?: string
  }>) => {
    try {
      const response = await fetch(`/api/doctors/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(doctorData),
      })

      const result: ApiResponse<DoctorWithSchedules> = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to update doctor')
      }

      // Refresh doctors list
      await fetchDoctors()
      return result.data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update doctor')
    }
  }

  const deleteDoctor = async (id: string) => {
    try {
      const response = await fetch(`/api/doctors/${id}`, {
        method: 'DELETE',
      })

      const result: ApiResponse = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to delete doctor')
      }

      // Refresh doctors list
      await fetchDoctors()
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete doctor')
    }
  }

  const createSchedule = async (doctorId: string, scheduleData: {
    dayOfWeek: number
    startTime: string
    endTime: string
  }) => {
    try {
      const response = await fetch(`/api/doctors/${doctorId}/schedules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(scheduleData),
      })

      const result: ApiResponse = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Failed to create schedule')
      }

      // Refresh doctors list to get updated schedules
      await fetchDoctors()
      return result.data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create schedule')
    }
  }

  return {
    doctors,
    loading,
    error,
    pagination,
    refetch: fetchDoctors,
    createDoctor,
    updateDoctor,
    deleteDoctor,
    createSchedule
  }
}