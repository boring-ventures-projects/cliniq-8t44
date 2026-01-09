import { PrismaClient, UserRole, OrgStatus, BillingCycle } from '@prisma/client';

// Use direct URL for seeding to avoid pooler issues
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL || process.env.DATABASE_URL
    }
  }
});

async function main() {
  console.log('🌱 Starting database seed...');

  try {
    // Create Super Admin User
    const superAdmin = await prisma.user.upsert({
      where: { email: 'admin@boring.lat' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000001', // Fixed ID for consistency
        email: 'admin@boring.lat',
        name: 'Super Admin',
        role: UserRole.SUPER_ADMIN,
      },
    });
    console.log('✅ Super Admin user created:', superAdmin.email);

    // Create a sample plan
    const basicPlan = await prisma.plan.upsert({
      where: { id: 'basic-plan' },
      update: {},
      create: {
        id: 'basic-plan',
        name: 'Plan Básico',
        price: 99.00,
        currency: 'BOB',
        billingCycle: BillingCycle.MONTHLY,
        doctorLimit: 5,
        patientLimit: 100,
        features: {
          appointments: true,
          whatsapp: true,
          analytics: true,
        },
      },
    });
    console.log('✅ Basic plan created:', basicPlan.name);

    // Create a sample organization
    const organization = await prisma.organization.upsert({
      where: { slug: 'demo-clinic' },
      update: {},
      create: {
        name: 'Clínica Demo',
        slug: 'demo-clinic',
        email: 'info@demo-clinic.com',
        phone: '+591 70000000',
        address: 'Av. Principal #123, Santa Cruz, Bolivia',
        status: OrgStatus.ACTIVE,
        description: 'Esta es una clínica de demostración para pruebas del sistema',
      },
    });
    console.log('✅ Sample organization created:', organization.name);

    // Create a clinic admin user
    const clinicAdmin = await prisma.user.upsert({
      where: { email: 'admin@demo-clinic.com' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000002',
        email: 'admin@demo-clinic.com',
        name: 'Admin Clínica',
        role: UserRole.CLINIC_ADMIN,
        organizationId: organization.id,
      },
    });
    console.log('✅ Clinic admin user created:', clinicAdmin.email);

    // Create sample doctors
    const doctor1 = await prisma.doctor.create({
      data: {
        name: 'Dr. Juan Pérez',
        email: 'juan.perez@demo-clinic.com',
        phone: '+591 70000001',
        specialization: 'Medicina General',
        licenseNumber: 'MED-12345',
        organizationId: organization.id,
        schedules: {
          create: [
            { dayOfWeek: 1, startTime: '08:00', endTime: '12:00' },
            { dayOfWeek: 1, startTime: '14:00', endTime: '18:00' },
            { dayOfWeek: 2, startTime: '08:00', endTime: '12:00' },
            { dayOfWeek: 2, startTime: '14:00', endTime: '18:00' },
            { dayOfWeek: 3, startTime: '08:00', endTime: '12:00' },
            { dayOfWeek: 3, startTime: '14:00', endTime: '18:00' },
            { dayOfWeek: 4, startTime: '08:00', endTime: '12:00' },
            { dayOfWeek: 4, startTime: '14:00', endTime: '18:00' },
            { dayOfWeek: 5, startTime: '08:00', endTime: '12:00' },
          ],
        },
      },
    });

    const doctor2 = await prisma.doctor.create({
      data: {
        name: 'Dra. María González',
        email: 'maria.gonzalez@demo-clinic.com',
        phone: '+591 70000002',
        specialization: 'Pediatría',
        licenseNumber: 'MED-54321',
        organizationId: organization.id,
        schedules: {
          create: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '13:00' },
            { dayOfWeek: 2, startTime: '09:00', endTime: '13:00' },
            { dayOfWeek: 3, startTime: '09:00', endTime: '13:00' },
            { dayOfWeek: 4, startTime: '09:00', endTime: '13:00' },
            { dayOfWeek: 5, startTime: '09:00', endTime: '13:00' },
            { dayOfWeek: 5, startTime: '15:00', endTime: '19:00' },
          ],
        },
      },
    });
    console.log('✅ Sample doctors created');

    // Create sample services
    const service1 = await prisma.service.create({
      data: {
        name: 'Consulta General',
        description: 'Consulta médica general con evaluación completa',
        price: 150.00,
        durationInMinutes: 30,
        organizationId: organization.id,
      },
    });

    const service2 = await prisma.service.create({
      data: {
        name: 'Consulta Pediátrica',
        description: 'Consulta especializada para niños',
        price: 200.00,
        durationInMinutes: 45,
        organizationId: organization.id,
      },
    });
    console.log('✅ Sample services created');

    // Create sample patients
    const patient1 = await prisma.patient.create({
      data: {
        name: 'Carlos Mendoza',
        phone: '+591 70000100',
        email: 'carlos.mendoza@email.com',
        dateOfBirth: new Date('1985-05-15'),
        address: 'Calle Falsa 123',
        organizationId: organization.id,
      },
    });

    const patient2 = await prisma.patient.create({
      data: {
        name: 'Ana Rodríguez',
        phone: '+591 70000101',
        email: 'ana.rodriguez@email.com',
        dateOfBirth: new Date('1990-08-20'),
        address: 'Av. Siempreviva 742',
        organizationId: organization.id,
      },
    });

    const patient3 = await prisma.patient.create({
      data: {
        name: 'Luis Fernández',
        phone: '+591 70000102',
        dateOfBirth: new Date('2010-03-10'),
        organizationId: organization.id,
      },
    });
    console.log('✅ Sample patients created');

    // Create sample appointments
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);

    await prisma.appointment.create({
      data: {
        scheduledAt: tomorrow,
        duration: 30,
        status: 'SCHEDULED',
        notes: 'Control rutinario',
        patientId: patient1.id,
        doctorId: doctor1.id,
        organizationId: organization.id,
        serviceId: service1.id,
      },
    });

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    nextWeek.setHours(10, 30, 0, 0);

    await prisma.appointment.create({
      data: {
        scheduledAt: nextWeek,
        duration: 45,
        status: 'CONFIRMED',
        notes: 'Vacunación y control de crecimiento',
        patientId: patient3.id,
        doctorId: doctor2.id,
        organizationId: organization.id,
        serviceId: service2.id,
      },
    });
    console.log('✅ Sample appointments created');

    console.log('\n🎉 Database seed completed successfully!');
    console.log('\n📝 Test credentials:');
    console.log('   Super Admin: admin@boring.lat');
    console.log('   Clinic Admin: admin@demo-clinic.com');
    console.log('\n💡 Note: You need to create passwords for these users via Supabase Auth');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });