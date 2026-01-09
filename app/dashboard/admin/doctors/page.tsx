'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit2, Trash2, Search, Stethoscope, Mail, Phone, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'

interface Doctor {
  id: string
  name: string
  specialization: string
  phone?: string
  email?: string
  licenseNumber?: string
  organizationId: string
  userId?: string
  createdAt: string
  updatedAt: string
  _count?: {
    appointments: number
    schedules: number
  }
}

export default function AdminDoctorsPage() {
  const router = useRouter()
  const { user, loading: userLoading } = useCurrentUser()
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Fetch doctors
  const fetchDoctors = async () => {
    if (!user?.organizationId) return

    try {
      setLoading(true)
      const response = await fetch(`/api/doctors?organizationId=${user.organizationId}`)

      if (!response.ok) {
        throw new Error('Failed to fetch doctors')
      }

      const data = await response.json()
      setDoctors(data.success ? data.data.data : [])
    } catch (error) {
      console.error('Error fetching doctors:', error)
      toast.error('Error al cargar doctores')
    } finally {
      setLoading(false)
    }
  }

  // Fetch on mount
  useEffect(() => {
    if (user?.organizationId && !userLoading) {
      fetchDoctors()
    }
  }, [user?.organizationId, userLoading])

  // Handle delete
  const handleDelete = async () => {
    if (!doctorToDelete) return

    try {
      setDeleting(true)
      const response = await fetch(`/api/doctors/${doctorToDelete.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete doctor')
      }

      toast.success('Doctor eliminado exitosamente')
      setDeleteDialogOpen(false)
      setDoctorToDelete(null)
      fetchDoctors()
    } catch (error) {
      console.error('Error deleting doctor:', error)
      toast.error('Error al eliminar doctor')
    } finally {
      setDeleting(false)
    }
  }

  // Filter doctors
  const filteredDoctors = doctors.filter(doctor =>
    doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doctor.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (userLoading || loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Doctores</h1>
          <p className="text-muted-foreground">
            Gestiona los doctores de tu clínica
          </p>
        </div>
        <Link href="/dashboard/admin/doctors/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Doctor
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctores</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctors.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Doctores</CardTitle>
          <CardDescription>
            Todos los doctores registrados en tu clínica
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, especialización o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          {/* Table */}
          {filteredDoctors.length === 0 ? (
            <div className="text-center py-12">
              <Stethoscope className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No hay doctores</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? 'No se encontraron doctores con ese criterio' : 'Comienza agregando tu primer doctor'}
              </p>
              {!searchTerm && (
                <Link href="/dashboard/admin/doctors/new">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar Doctor
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Especialización</TableHead>
                    <TableHead>Contacto</TableHead>
                    <TableHead>Licencia</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDoctors.map((doctor) => (
                    <TableRow key={doctor.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center">
                          <Stethoscope className="mr-2 h-4 w-4 text-muted-foreground" />
                          {doctor.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{doctor.specialization}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-sm">
                          {doctor.email && (
                            <div className="flex items-center text-muted-foreground">
                              <Mail className="mr-1 h-3 w-3" />
                              {doctor.email}
                            </div>
                          )}
                          {doctor.phone && (
                            <div className="flex items-center text-muted-foreground">
                              <Phone className="mr-1 h-3 w-3" />
                              {doctor.phone}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {doctor.licenseNumber || (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Link href={`/dashboard/admin/doctors/${doctor.id}/edit`}>
                            <Button variant="ghost" size="sm">
                              <Edit2 className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDoctorToDelete(doctor)
                              setDeleteDialogOpen(true)
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar Doctor?</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar a <strong>{doctorToDelete?.name}</strong>?
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}