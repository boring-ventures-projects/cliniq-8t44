import { NextRequest, NextResponse } from 'next/server'
import { patientRepository } from '@/lib/repositories/patient.repository'
import { withAuth } from '@/lib/middleware/route-protection'
import { canAccessOrganization } from '@/lib/auth/auth.utils'
import type { CreatePatientRequest, ApiResponse, PatientWithAppointments } from '@/lib/types'

// GET /api/patients/[id] - Get patient by ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAuth(async (user) => {
    try {
      const { id } = await params

      const patient = await patientRepository.findById(id)

      if (!patient) {
        return NextResponse.json({
          success: false,
          error: 'Patient not found'
        } as ApiResponse, { status: 404 })
      }

      // Check access permissions
      if (!canAccessOrganization(user, patient.organizationId)) {
        return NextResponse.json({
          success: false,
          error: 'Access denied'
        } as ApiResponse, { status: 403 })
      }

      return NextResponse.json({
        success: true,
        data: patient
      } as ApiResponse<PatientWithAppointments>)
    } catch (error) {
      console.error('Error:', error)
      return NextResponse.json({
        success: false,
        error: 'Internal server error'
      } as ApiResponse, { status: 500 })
    }
  })
}

// PUT /api/patients/[id] - Update patient
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAuth(async (user) => {
    try {
      const { id } = await params
      const body = await req.json()

      // Get existing patient to check permissions
      const existingPatient = await patientRepository.findById(id)
      if (!existingPatient) {
        return NextResponse.json({
          success: false,
          error: 'Patient not found'
        } as ApiResponse, { status: 404 })
      }

      if (!canAccessOrganization(user, existingPatient.organizationId)) {
        return NextResponse.json({
          success: false,
          error: 'Access denied'
        } as ApiResponse, { status: 403 })
      }

      // If updating phone, check for conflicts
      if (body.phone && body.phone !== existingPatient.phone) {
        const phoneExists = await patientRepository.findByPhone(body.phone)
        if (phoneExists) {
          return NextResponse.json({
            success: false,
            error: 'Patient with this phone number already exists'
          } as ApiResponse, { status: 409 })
        }
      }

      const patient = await patientRepository.update(id, body)

      return NextResponse.json({
        success: true,
        data: patient,
        message: 'Patient updated successfully'
      } as ApiResponse<PatientWithAppointments>)
    } catch (error) {
      console.error('Error:', error)
      return NextResponse.json({
        success: false,
        error: 'Internal server error'
      } as ApiResponse, { status: 500 })
    }
  })
}

// DELETE /api/patients/[id] - Delete patient
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAuth(async (user) => {
    try {
      const { id } = await params

      // Get existing patient to check permissions
      const existingPatient = await patientRepository.findById(id)
      if (!existingPatient) {
        return NextResponse.json({
          success: false,
          error: 'Patient not found'
        } as ApiResponse, { status: 404 })
      }

      // Only super admins and clinic admins can delete patients
      if (user.role === 'DOCTOR' || !canAccessOrganization(user, existingPatient.organizationId)) {
        return NextResponse.json({
          success: false,
          error: 'Access denied'
        } as ApiResponse, { status: 403 })
      }

      // Check if patient has appointments
      if (existingPatient.appointments.length > 0) {
        return NextResponse.json({
          success: false,
          error: 'Cannot delete patient with existing appointments'
        } as ApiResponse, { status: 409 })
      }

      const success = await patientRepository.delete(id)

      if (!success) {
        return NextResponse.json({
          success: false,
          error: 'Failed to delete patient'
        } as ApiResponse, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        message: 'Patient deleted successfully'
      } as ApiResponse)
    } catch (error) {
      console.error('Error:', error)
      return NextResponse.json({
        success: false,
        error: 'Internal server error'
      } as ApiResponse, { status: 500 })
    }
  })
}