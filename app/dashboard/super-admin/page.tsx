export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, Calendar, AlertTriangle } from 'lucide-react';

async function getStats() {
  // Check if we should use mock data
  const useMockData = process.env.NODE_ENV === 'development' && process.env.USE_MOCK_DATA === 'true';

  if (useMockData) {
    const { mockStats } = await import('@/lib/mock-data');
    console.log('🎭 Using mock data for stats');
    return mockStats;
  }

  try {
    // Add timeout to queries to fail fast
    const timeout = (ms: number) => new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Query timeout')), ms)
    );

    const [organizationCount, userCount, doctorCount, appointmentCount] = await Promise.race([
      Promise.all([
        prisma.organization.count().catch(() => 0),
        prisma.user.count().catch(() => 0),
        prisma.doctor.count().catch(() => 0),
        prisma.appointment.count().catch(() => 0),
      ]),
      timeout(5000) // 5 second timeout
    ]) as [number, number, number, number];

    return { organizationCount, userCount, doctorCount, appointmentCount, error: false };
  } catch (error) {
    console.error('⚠️ Database unavailable, using fallback stats:', error);
    return {
      organizationCount: 0,
      userCount: 0,
      doctorCount: 0,
      appointmentCount: 0,
      error: true
    };
  }
}

async function getRecentOrganizations() {
  // Check if we should use mock data
  const useMockData = process.env.NODE_ENV === 'development' && process.env.USE_MOCK_DATA === 'true';

  if (useMockData) {
    const { mockOrganizations } = await import('@/lib/mock-data');
    console.log('🎭 Using mock data for organizations');
    return mockOrganizations;
  }

  try {
    // Add timeout for faster failure
    const timeout = (ms: number) => new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Query timeout')), ms)
    );

    const organizations = await Promise.race([
      prisma.organization.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: {
              users: true,
              doctors: true,
              patients: true,
            },
          },
        },
      }),
      timeout(3000) // 3 second timeout
    ]);

    return organizations;
  } catch (error) {
    console.error('⚠️ Database unavailable for organizations, using empty array:', error);
    return [];
  }
}

export default async function SuperAdminDashboard() {
  const stats = await getStats();
  const recentOrganizations = await getRecentOrganizations();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Panel de Super Administrador</h1>
        <p className="text-muted-foreground">Gestión completa del sistema de clínicas</p>
        {stats.error && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <span className="text-sm text-yellow-800">
              Conexión a base de datos intermitente. Los datos pueden no estar actualizados.
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clínicas Totales</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.organizationCount}</div>
            <p className="text-xs text-muted-foreground">Organizaciones activas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Totales</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.userCount}</div>
            <p className="text-xs text-muted-foreground">Usuarios en el sistema</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Doctores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.doctorCount}</div>
            <p className="text-xs text-muted-foreground">Doctores registrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Citas Totales</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.appointmentCount}</div>
            <p className="text-xs text-muted-foreground">Citas programadas</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organizaciones Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentOrganizations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
                <p>No se pudieron cargar las organizaciones</p>
                <p className="text-xs">Verifica la conexión a la base de datos</p>
              </div>
            ) : (
              recentOrganizations.map((org) => (
                <div key={org.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{org.name}</p>
                    <p className="text-sm text-muted-foreground">{org.email}</p>
                  </div>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span>{org._count.users} usuarios</span>
                    <span>{org._count.doctors} doctores</span>
                    <span>{org._count.patients} pacientes</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}