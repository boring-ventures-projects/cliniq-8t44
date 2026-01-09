import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Edit, Mail, Phone, Building2, Calendar, Clock, User } from 'lucide-react'
import Link from 'next/link'

interface DoctorDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function DoctorDetailPage({
  params,
}: DoctorDetailPageProps) {
  const { id } = await params

  const doctor = await prisma.doctor.findUnique({
    where: { id: id },
    include: {
      organization: {
        select: {
          id: true,
          name: true,
          slug: true,
          phone: true,
          email: true,
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      schedules: {
        orderBy: { dayOfWeek: 'asc' },
      },
      appointments: {
        take: 10,
        orderBy: { scheduledAt: 'desc' },
        include: {
          patient: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      },
      _count: {
        select: {
          appointments: true,
          schedules: true,
        },
      },
    },
  })

  if (!doctor) {
    notFound()
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getDayName = (dayOfWeek: number) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
    return days[dayOfWeek]
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800'
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800'
      case 'COMPLETED':
        return 'bg-gray-100 text-gray-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg">
              {getInitials(doctor.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{doctor.name}</h1>
            <p className="text-muted-foreground">{doctor.specialization}</p>
            {doctor.licenseNumber && (
              <p className="text-sm text-muted-foreground">Lic. {doctor.licenseNumber}</p>
            )}
          </div>
        </div>
        <Link href={`/super-admin/doctors/${doctor.id}/edit`}>
          <Button>
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Citas Totales</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctor._count.appointments}</div>
            <p className="text-xs text-muted-foreground">
              Citas registradas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Horarios</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctor._count.schedules}</div>
            <p className="text-xs text-muted-foreground">
              Horarios configurados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estado</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Badge variant={doctor.user ? "default" : "secondary"}>
              {doctor.user ? "Con Usuario" : "Sin Usuario"}
            </Badge>
            <p className="text-xs text-muted-foreground mt-1">
              {doctor.user ? "Puede acceder al sistema" : "Solo registro"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Organización</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold">{doctor.organization.name}</div>
            <p className="text-xs text-muted-foreground">
              Clínica asignada
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Información de Contacto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {doctor.email && (
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">{doctor.email}</p>
                </div>
              </div>
            )}

            {doctor.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Teléfono</p>
                  <p className="text-sm text-muted-foreground">{doctor.phone}</p>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-3">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Organización</p>
                <p className="text-sm text-muted-foreground">{doctor.organization.name}</p>
              </div>
            </div>

            {doctor.user && (
              <div className="flex items-center space-x-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Usuario del Sistema</p>
                  <p className="text-sm text-muted-foreground">{doctor.user.email}</p>
                  <Badge variant="outline" className="mt-1">{doctor.user.role}</Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Horarios de Atención</CardTitle>
            <CardDescription>Horarios configurados para la semana</CardDescription>
          </CardHeader>
          <CardContent>
            {doctor.schedules.length > 0 ? (
              <div className="space-y-3">
                {doctor.schedules.map((schedule) => (
                  <div key={schedule.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{getDayName(schedule.dayOfWeek)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {schedule.startTime} - {schedule.endTime}
                      </p>
                    </div>
                    <Badge variant={schedule.isActive ? "default" : "secondary"}>
                      {schedule.isActive ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No hay horarios configurados</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Citas Recientes</CardTitle>
          <CardDescription>Últimas 10 citas programadas</CardDescription>
        </CardHeader>
        <CardContent>
          {doctor.appointments.length > 0 ? (
            <div className="space-y-4">
              {doctor.appointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between border-b pb-2 last:border-b-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{appointment.patient.name}</p>
                    <p className="text-xs text-muted-foreground">{appointment.patient.phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">
                      {new Date(appointment.scheduledAt).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(appointment.scheduledAt).toLocaleTimeString('es-ES', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div>
                    <Badge className={getStatusColor(appointment.status)}>
                      {appointment.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No hay citas registradas</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}