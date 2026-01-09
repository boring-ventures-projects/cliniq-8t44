'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { MoreHorizontal, Edit, Trash, Eye, Calendar, User } from 'lucide-react'
import { toast } from 'sonner'

interface Doctor {
  id: string
  name: string
  email?: string | null
  phone?: string | null
  specialization: string
  licenseNumber?: string | null
  organization: {
    id: string
    name: string
    slug: string
  }
  user?: {
    id: string
    email: string
    role: string
  } | null
  _count: {
    appointments: number
    schedules: number
  }
  createdAt: Date
  updatedAt: Date
}

interface DoctorTableProps {
  doctors: Doctor[]
  organizations?: Array<{
    id: string
    name: string
  }>
}

export function DoctorTable({ doctors, organizations }: DoctorTableProps) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleView = (doctor: Doctor) => {
    router.push(`/dashboard/super-admin/doctors/${doctor.id}`)
  }

  const handleEdit = (doctor: Doctor) => {
    router.push(`/dashboard/super-admin/doctors/${doctor.id}/edit`)
  }

  const handleSchedule = (doctor: Doctor) => {
    router.push(`/dashboard/super-admin/doctors/${doctor.id}/schedule`)
  }

  const handleDelete = async (doctor: Doctor) => {
    if (!confirm(`¿Está seguro de eliminar al doctor ${doctor.name}?`)) {
      return
    }

    setLoadingId(doctor.id)
    try {
      const response = await fetch(`/api/doctors/${doctor.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error al eliminar el doctor')
      }

      toast.success('Doctor eliminado exitosamente')
      router.refresh()
    } catch (error) {
      console.error('Error deleting doctor:', error)
      toast.error(error instanceof Error ? error.message : 'Error al eliminar el doctor')
    } finally {
      setLoadingId(null)
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (doctors.length === 0) {
    return (
      <div className="text-center py-8">
        <User className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">No hay doctores</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Comienza agregando un nuevo doctor al sistema.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Doctor</TableHead>
            <TableHead>Especialización</TableHead>
            <TableHead>Organización</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead>Citas</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="w-[100px]">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {doctors.map((doctor) => (
            <TableRow key={doctor.id}>
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">
                      {getInitials(doctor.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{doctor.name}</div>
                    {doctor.licenseNumber && (
                      <div className="text-sm text-muted-foreground">
                        Lic. {doctor.licenseNumber}
                      </div>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{doctor.specialization}</Badge>
              </TableCell>
              <TableCell>
                <div className="font-medium">{doctor.organization.name}</div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {doctor.email && (
                    <div className="text-muted-foreground">{doctor.email}</div>
                  )}
                  {doctor.phone && (
                    <div className="text-muted-foreground">{doctor.phone}</div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  <div>{doctor._count.appointments} total</div>
                  <div className="text-muted-foreground">
                    {doctor._count.schedules} horarios
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={doctor.user ? "default" : "secondary"}>
                  {doctor.user ? "Con Usuario" : "Sin Usuario"}
                </Badge>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="h-8 w-8 p-0"
                      disabled={loadingId === doctor.id}
                    >
                      <span className="sr-only">Abrir menú</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => handleView(doctor)}>
                      <Eye className="mr-2 h-4 w-4" />
                      Ver Perfil
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEdit(doctor)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleSchedule(doctor)}>
                      <Calendar className="mr-2 h-4 w-4" />
                      Horarios
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => handleDelete(doctor)}
                      className="text-destructive"
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}