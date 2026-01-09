import { NextRequest, NextResponse } from 'next/server';
import { AppointmentRepository } from '@/lib/repositories/appointment-repository';
import { withAuth } from '@/lib/middleware/route-protection';
import { UserRole } from '@prisma/client';
import { parseISO } from 'date-fns';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      const { searchParams } = new URL(request.url);

      let appointments;

      if (user.role === UserRole.SUPER_ADMIN) {
        // Super admin can see all appointments
        const organizationId = searchParams.get('organizationId');
        if (organizationId) {
          appointments = await AppointmentRepository.findByOrganization(organizationId);
        } else {
          // Get appointments from all organizations
          appointments = await AppointmentRepository.findByOrganization('');
        }
      } else if (user.role === UserRole.DOCTOR) {
        // Doctors can only see their own appointments
        const doctorProfile = await prisma.doctor.findUnique({
          where: { userId: user.id },
        });

        if (!doctorProfile) {
          return NextResponse.json(
            { error: 'Doctor profile not found' },
            { status: 404 }
          );
        }

        appointments = await AppointmentRepository.findByDoctor(doctorProfile.id);
      } else if (user.organizationId) {
        // Clinic admin and staff can see their organization's appointments
        appointments = await AppointmentRepository.findByOrganization(user.organizationId);
      } else {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }

      return NextResponse.json({
        appointments,
        total: appointments.length,
      });
    } catch (error) {
      console.error('Error fetching appointments:', error);
      return NextResponse.json(
        { error: 'Failed to fetch appointments' },
        { status: 500 }
      );
    }
  });
}

export async function POST(request: NextRequest) {
  return withAuth(async (user) => {
    try {
      if (!user.organizationId && user.role !== UserRole.SUPER_ADMIN) {
        return NextResponse.json(
          { error: 'Organization required' },
          { status: 400 }
        );
      }

      const body = await request.json();
      const {
        patientId,
        patientName,
        patientEmail,
        patientPhone,
        doctorId,
        scheduledAt,
        duration = 30,
        reason,
        serviceId,
        notes,
        source = 'manual',
      } = body;

      let finalDoctorId = doctorId;
      let organizationId;

      // If doctor role, get their own doctor profile
      if (user.role === UserRole.DOCTOR) {
        const doctorProfile = await prisma.doctor.findUnique({
          where: { userId: user.id },
        });

        if (!doctorProfile) {
          return NextResponse.json(
            { error: 'Doctor profile not found' },
            { status: 404 }
          );
        }

        finalDoctorId = doctorProfile.id;
        organizationId = doctorProfile.organizationId;
      } else {
        // For other roles, validate doctorId and get organization
        if (!finalDoctorId) {
          return NextResponse.json(
            { error: 'Doctor ID is required' },
            { status: 400 }
          );
        }

        const doctor = await prisma.doctor.findUnique({
          where: { id: finalDoctorId },
          select: { organizationId: true },
        });

        if (!doctor) {
          return NextResponse.json(
            { error: 'Doctor not found' },
            { status: 404 }
          );
        }

        organizationId = doctor.organizationId;

        // Check organization access
        if (user.role !== UserRole.SUPER_ADMIN &&
            user.organizationId !== organizationId) {
          return NextResponse.json(
            { error: 'Access denied' },
            { status: 403 }
          );
        }
      }

      // Validate required fields
      if ((!patientId && !patientName) || !scheduledAt) {
        return NextResponse.json(
          { error: 'Patient information and scheduled time are required' },
          { status: 400 }
        );
      }

      const appointment = await AppointmentRepository.create({
        patientId,
        patientName,
        patientEmail,
        patientPhone,
        doctorId: finalDoctorId,
        organizationId,
        scheduledAt: parseISO(scheduledAt),
        duration,
        reason,
        serviceId,
        notes,
        source,
      });

      return NextResponse.json(appointment);
    } catch (error: any) {
      console.error('Error creating appointment:', error);

      if (error.message === 'Time slot is not available') {
        return NextResponse.json(
          { error: 'Time slot is not available' },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to create appointment' },
        { status: 500 }
      );
    }
  });
}