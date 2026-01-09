export const dynamic = 'force-dynamic'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building2, Users, Calendar, UserCheck } from 'lucide-react'
import { getCurrentUser } from '@/lib/auth/auth.utils'
import { redirect } from 'next/navigation'

export default async function AdminDashboard() {
  const user = await getCurrentUser()

  if (!user || user.role !== 'CLINIC_ADMIN') {
    redirect('/auth/login')
  }

  // Obtener datos específicos de la organización del admin
  const userWithOrg = await prisma.user.findUnique({
    where: { id: user.id },
    include: { organization: true }
  })

  if (!userWithOrg?.organization) {
    redirect('/setup')
  }

  const organizationId = userWithOrg.organization.id

  const [doctorCount, patientCount, appointmentCount, todayAppointments] = await Promise.all([
    prisma.doctor.count({
      where: { organizationId }
    }),
    prisma.patient.count({
      where: { organizationId }
    }),
    prisma.appointment.count({
      where: {
        doctor: { organizationId }
      }
    }),
    prisma.appointment.count({
      where: {
        doctor: { organizationId },
        scheduledAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lt: new Date(new Date().setHours(23, 59, 59, 999))
        }
      }
    })
  ])

  const recentAppointments = await prisma.appointment.findMany({
    where: {
      doctor: { organizationId }
    },
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      patient: {
        select: { name: true }
      },
      doctor: {
        select: { name: true }
      }
    }
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Panel de Administración</h1>
        <p className="text-muted-foreground">
          Gestión de {userWithOrg.organization.name}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Doctores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctorCount}</div>
            <p className="text-xs text-muted-foreground">En tu clínica</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pacientes</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patientCount}</div>
            <p className="text-xs text-muted-foreground">Pacientes registrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Citas Totales</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointmentCount}</div>
            <p className="text-xs text-muted-foreground">Todas las citas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Citas Hoy</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{todayAppointments}</div>
            <p className="text-xs text-muted-foreground">Programadas para hoy</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Citas Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentAppointments.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No hay citas recientes
              </p>
            ) : (
              recentAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {appointment.patient.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Dr. {appointment.doctor.name}
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(appointment.scheduledAt).toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}