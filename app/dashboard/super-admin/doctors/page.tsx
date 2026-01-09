'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { useCreateDoctor } from '@/lib/hooks/api/use-doctors-api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Users, Building2, Activity, Loader2, Search, Pencil, Trash2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DoctorForm } from '@/components/doctors/doctor-form'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface Doctor {
  id: string
  name: string
  email: string | null
  phone: string | null
  specialization: string
  licenseNumber: string | null
  organizationId: string
  organization: {
    id: string
    name: string
  }
  _count?: {
    appointments: number
  }
}

interface Organization {
  id: string
  name: string
}

export default function SuperAdminDoctorsPage() {
  const router = useRouter()
  const { user, loading: userLoading } = useCurrentUser()
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null)
  const createDoctorMutation = useCreateDoctor()

  const fetchData = async () => {
    try {
      setLoading(true)
      const [doctorsRes, orgsRes] = await Promise.all([
        fetch('/api/doctors'),
        fetch('/api/organizations')
      ])

      if (doctorsRes.ok) {
        const doctorsData = await doctorsRes.json()
        if (doctorsData.success) {
          setDoctors(doctorsData.data.data || [])
        }
      }

      if (orgsRes.ok) {
        const orgsData = await orgsRes.json()
        if (orgsData.success) {
          setOrganizations(orgsData.data || [])
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Error al cargar los datos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.role === 'SUPER_ADMIN' && !userLoading) {
      fetchData()
    }
  }, [user?.role, userLoading])

  const handleCreateDoctor = async (data: {
    name: string
    email?: string
    phone?: string
    specialization: string
    licenseNumber?: string
    organizationId?: string
  }) => {
    try {
      await createDoctorMutation.mutateAsync(data)
      setIsCreateDialogOpen(false)
      await fetchData()
    } catch (error) {
      console.error('Failed to create doctor:', error)
    }
  }

  const handleDeleteDoctor = async () => {
    if (!doctorToDelete) return

    try {
      const response = await fetch(`/api/doctors/${doctorToDelete.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        toast.success('Doctor eliminado exitosamente')
        await fetchData()
      } else {
        toast.error('Error al eliminar el doctor')
      }
    } catch (error) {
      console.error('Error deleting doctor:', error)
      toast.error('Error al eliminar el doctor')
    } finally {
      setDeleteDialogOpen(false)
      setDoctorToDelete(null)
    }
  }

  if (userLoading || loading) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    )
  }

  if (!user || user.role !== 'SUPER_ADMIN') {
    router.push('/auth/login')
    return null
  }

  const filteredDoctors = doctors.filter(doctor =>
    doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.organization.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const stats = {
    totalDoctors: doctors.length,
    activeOrganizations: new Set(doctors.map(d => d.organizationId)).size,
    totalAppointments: doctors.reduce((sum, d) => sum + (d._count?.appointments || 0), 0),
    specializations: new Set(doctors.map(d => d.specialization)).size,
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Todos los Doctores</h2>
          <p className="text-muted-foreground">Gestiona profesionales médicos de todas las clínicas</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Doctor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Doctor</DialogTitle>
            </DialogHeader>
            <DoctorForm
              organizations={organizations}
              onSave={handleCreateDoctor}
              onCancel={() => setIsCreateDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDoctors}</div>
            <p className="text-xs text-muted-foreground">En todas las clínicas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clínicas Activas</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeOrganizations}</div>
            <p className="text-xs text-muted-foreground">Con personal médico</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Citas</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAppointments}</div>
            <p className="text-xs text-muted-foreground">En todo el sistema</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Especializaciones</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.specializations}</div>
            <p className="text-xs text-muted-foreground">Diferentes especialidades</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de Doctores</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar doctores..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredDoctors.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? 'No se encontraron doctores' : 'No hay doctores registrados'}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Especialización</TableHead>
                  <TableHead>Clínica</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDoctors.map((doctor) => (
                  <TableRow key={doctor.id}>
                    <TableCell className="font-medium">{doctor.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{doctor.specialization}</Badge>
                    </TableCell>
                    <TableCell>{doctor.organization.name}</TableCell>
                    <TableCell>{doctor.email || '-'}</TableCell>
                    <TableCell>{doctor.phone || '-'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/dashboard/super-admin/doctors/${doctor.id}/edit`)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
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
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Esto eliminará permanentemente al doctor{' '}
              <span className="font-semibold">{doctorToDelete?.name}</span> del sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteDoctor}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}