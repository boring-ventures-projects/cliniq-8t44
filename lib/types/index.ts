import type {
  Organization,
  User,
  Doctor,
  Patient,
  Appointment,
  DoctorSchedule,
  Service,
  UserRole,
  AppointmentStatus,
  OrgStatus
} from '@prisma/client'

// Base Types
export type {
  Organization,
  User,
  Doctor,
  Patient,
  Appointment,
  DoctorSchedule,
  Service,
  UserRole,
  AppointmentStatus,
  OrgStatus
}

// Extended Types with Relations
export type OrganizationWithDetails = Organization & {
  users: User[]
  doctors: Doctor[]
  patients: Patient[]
  appointments: Appointment[]
  _count: {
    users: number
    doctors: number
    patients: number
    appointments: number
  }
}

export type DoctorWithSchedules = Doctor & {
  schedules: DoctorSchedule[]
  organization: Organization
  user?: User | null
  _count: {
    appointments: number
  }
  status?: string
  todayAppointments?: number
  nextAvailable?: string
  workingHours?: string
  experience?: string
  rating?: number
}

export type AppointmentWithDetails = Appointment & {
  patient: Patient
  doctor: Doctor
  organization: Organization
  service?: Service | null
}

export type PatientWithAppointments = Patient & {
  appointments: Appointment[]
  organization: Organization
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Request Types
export interface CreateOrganizationRequest {
  name: string
  slug: string
  description?: string
  phone?: string
  email?: string
  address?: string
}

export interface UpdateOrganizationRequest {
  name?: string
  description?: string
  phone?: string
  email?: string
  address?: string
  status?: OrgStatus
}

export interface CreateDoctorRequest {
  name: string
  email?: string
  phone?: string
  specialization: string
  licenseNumber?: string
  organizationId: string
}

export interface CreatePatientRequest {
  name: string
  phone: string
  email?: string
  dateOfBirth?: string
  address?: string
  organizationId: string
}

export interface CreateAppointmentRequest {
  patientId: string
  doctorId: string
  organizationId: string
  scheduledAt: string
  duration?: number
  notes?: string
  serviceId?: string
}

export interface UpdateAppointmentRequest {
  scheduledAt?: string
  duration?: number
  status?: AppointmentStatus
  notes?: string
}

// Auth Context Types
export interface AuthUser {
  id: string
  email: string
  name?: string
  role: UserRole
  organizationId?: string
}

// Pagination Types
export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// Filter Types
export interface AppointmentFilters extends PaginationParams {
  doctorId?: string
  patientId?: string
  status?: AppointmentStatus
  dateFrom?: string
  dateTo?: string
}

export interface DoctorFilters extends PaginationParams {
  specialization?: string
  organizationId?: string
}

export interface PatientFilters extends PaginationParams {
  organizationId?: string
}