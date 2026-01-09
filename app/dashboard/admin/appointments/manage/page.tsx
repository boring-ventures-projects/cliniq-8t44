'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
import { Calendar, Clock, Plus, Edit2, Trash2, User, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import {
  useAppointmentsAPI,
  useCreateAppointmentAPI,
  useUpdateAppointmentAPI,
  useDeleteAppointmentAPI,
  useCancelAppointmentAPI,
  type Appointment
} from '@/lib/hooks/queries/use-appointments-api'
import { useDoctorsAPI } from '@/lib/hooks/queries/use-doctors-api'
import { usePatientsAPI } from '@/lib/hooks/queries/use-patients-api'

export default function AppointmentsManagePage() {
  const { user } = useCurrentUser()
  const { data: appointments = [], isLoading: appointmentsLoading } = useAppointmentsAPI()
  const { data: doctors = [] } = useDoctorsAPI(user?.organizationId)
  const { data: patients = [] } = usePatientsAPI(user?.organizationId)
  const createAppointmentMutation = useCreateAppointmentAPI()
  const updateAppointmentMutation = useUpdateAppointmentAPI()
  const deleteAppointmentMutation = useDeleteAppointmentAPI()
  const cancelAppointmentMutation = useCancelAppointmentAPI()

  const [selectedDoctor, setSelectedDoctor] = useState<string>('all')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)

  const [formData, setFormData] = useState({
    doctorId: '',
    patientId: '',
    scheduledAt: '',
    duration: 30,
    notes: '',
  })


  const handleCreateAppointment = async () => {
    if (!user?.organizationId) {
      toast.error('No se pudo obtener la información de la organización')
      return
    }

    createAppointmentMutation.mutate({
      ...formData,
      organizationId: user.organizationId,
      scheduledAt: new Date(formData.scheduledAt).toISOString(),
    }, {
      onSuccess: () => {
        setIsCreateModalOpen(false)
        resetForm()
      }
    })
  }

  const handleUpdateAppointment = async () => {
    if (!selectedAppointment) return

    updateAppointmentMutation.mutate({
      id: selectedAppointment.id,
      ...formData,
      scheduledAt: new Date(formData.scheduledAt).toISOString(),
    }, {
      onSuccess: () => {
        setIsEditModalOpen(false)
        resetForm()
      }
    })
  }

  const handleDeleteAppointment = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta cita?')) return

    deleteAppointmentMutation.mutate(id)
  }

  const handleCancelAppointment = async (id: string) => {
    cancelAppointmentMutation.mutate(id)
  }

  const resetForm = () => {
    setFormData({
      doctorId: '',
      patientId: '',
      scheduledAt: '',
      duration: 30,
      notes: '',
    })
    setSelectedAppointment(null)
  }

  const openEditModal = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setFormData({
      doctorId: appointment.doctor?.id || '',
      patientId: appointment.patient?.id || '',
      scheduledAt: appointment.scheduledAt,
      duration: appointment.duration,
      notes: appointment.notes || '',
    })
    setIsEditModalOpen(true)
  }

  const openViewModal = (appointment: Appointment) => {
    setSelectedAppointment(appointment)
    setIsViewModalOpen(true)
  }

  const filteredAppointments = selectedDoctor === 'all'
    ? appointments
    : appointments.filter(app => app.doctor?.id === selectedDoctor)

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      SCHEDULED: 'bg-blue-100 text-blue-800',
      CONFIRMED: 'bg-green-100 text-green-800',
      IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
      COMPLETED: 'bg-gray-100 text-gray-800',
      CANCELLED: 'bg-red-100 text-red-800',
      NO_SHOW: 'bg-orange-100 text-orange-800',
    }

    const statusLabels = {
      SCHEDULED: 'Programada',
      CONFIRMED: 'Confirmada',
      IN_PROGRESS: 'En Progreso',
      COMPLETED: 'Completada',
      CANCELLED: 'Cancelada',
      NO_SHOW: 'No Asistió',
    }

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses]}`}>
        {statusLabels[status as keyof typeof statusLabels]}
      </span>
    )
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Gestión de Citas</h1>
        <p className="text-gray-500 mt-2">Administra las citas de todos los doctores</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <CardTitle>Citas</CardTitle>
                <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Filtrar por doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los doctores</SelectItem>
                    {doctors.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Nueva Cita
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Crear Nueva Cita</DialogTitle>
                    <DialogDescription>
                      Programa una nueva cita para un paciente
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="doctor">Doctor</Label>
                      <Select
                        value={formData.doctorId}
                        onValueChange={(value) => setFormData({...formData, doctorId: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un doctor" />
                        </SelectTrigger>
                        <SelectContent>
                          {doctors.map((doctor) => (
                            <SelectItem key={doctor.id} value={doctor.id}>
                              {doctor.name} - {doctor.specialization}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="patient">Paciente</Label>
                      <Select
                        value={formData.patientId}
                        onValueChange={(value) => setFormData({...formData, patientId: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un paciente" />
                        </SelectTrigger>
                        <SelectContent>
                          {patients.map((patient) => (
                            <SelectItem key={patient.id} value={patient.id}>
                              {patient.name} - {patient.phone}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="scheduledAt">Fecha y Hora</Label>
                      <Input
                        id="scheduledAt"
                        type="datetime-local"
                        value={formData.scheduledAt}
                        onChange={(e) => setFormData({...formData, scheduledAt: e.target.value})}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="duration">Duración (minutos)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={formData.duration}
                        onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="notes">Notas</Label>
                      <Input
                        id="notes"
                        placeholder="Notas adicionales..."
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleCreateAppointment}>
                      Crear Cita
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {appointmentsLoading ? (
              <div className="text-center py-8">Cargando...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha y Hora</TableHead>
                    <TableHead>Paciente</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Duración</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAppointments.map((appointment) => (
                    <TableRow key={appointment.id}>
                      <TableCell>
                        {format(new Date(appointment.scheduledAt), 'dd MMM yyyy HH:mm', { locale: es })}
                      </TableCell>
                      <TableCell>{appointment.patient?.name || 'Paciente no asignado'}</TableCell>
                      <TableCell>
                        <div>
                          <div>{appointment.doctor?.name || 'Doctor no asignado'}</div>
                          <div className="text-xs text-gray-500">{appointment.doctor?.specialization || ''}</div>
                        </div>
                      </TableCell>
                      <TableCell>{appointment.duration} min</TableCell>
                      <TableCell>{getStatusBadge(appointment.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openViewModal(appointment)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditModal(appointment)}
                            disabled={appointment.status === 'CANCELLED' || appointment.status === 'COMPLETED'}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          {appointment.status === 'SCHEDULED' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCancelAppointment(appointment.id)}
                            >
                              Cancelar
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal de Edición */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Cita</DialogTitle>
            <DialogDescription>
              Modifica los detalles de la cita
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-doctor">Doctor</Label>
              <Select
                value={formData.doctorId}
                onValueChange={(value) => setFormData({...formData, doctorId: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un doctor" />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.specialization}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-patient">Paciente</Label>
              <Select
                value={formData.patientId}
                onValueChange={(value) => setFormData({...formData, patientId: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un paciente" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name} - {patient.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-scheduledAt">Fecha y Hora</Label>
              <Input
                id="edit-scheduledAt"
                type="datetime-local"
                value={formData.scheduledAt}
                onChange={(e) => setFormData({...formData, scheduledAt: e.target.value})}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-duration">Duración (minutos)</Label>
              <Input
                id="edit-duration"
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-notes">Notas</Label>
              <Input
                id="edit-notes"
                placeholder="Notas adicionales..."
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateAppointment}>
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Vista */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Detalles de la Cita</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Fecha y Hora</p>
                  <p className="font-medium">
                    {format(new Date(selectedAppointment.scheduledAt), 'dd MMM yyyy HH:mm', { locale: es })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Duración</p>
                  <p className="font-medium">{selectedAppointment.duration} minutos</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Paciente</p>
                <p className="font-medium">{selectedAppointment.patient?.name || 'Paciente no asignado'}</p>
                <p className="text-sm">{selectedAppointment.patient?.phone || ''}</p>
                {selectedAppointment.patient?.email && (
                  <p className="text-sm">{selectedAppointment.patient.email}</p>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-500">Doctor</p>
                <p className="font-medium">{selectedAppointment.doctor?.name || 'Doctor no asignado'}</p>
                <p className="text-sm">{selectedAppointment.doctor?.specialization || ''}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Estado</p>
                {getStatusBadge(selectedAppointment.status)}
              </div>
              {selectedAppointment.notes && (
                <div>
                  <p className="text-sm text-gray-500">Notas</p>
                  <p className="font-medium">{selectedAppointment.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsViewModalOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}