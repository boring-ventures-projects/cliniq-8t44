'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { useDoctorAppointments, useCreateAppointment, useUpdateAppointment, useDeleteAppointment } from '@/lib/hooks/api/use-appointments-api'
import { AppointmentForm } from '@/components/appointments/appointment-form'
import {
  Calendar,
  Clock,
  User,
  Phone,
  CheckCircle,
  AlertCircle,
  Plus,
  Edit,
  Trash2,
  Loader2
} from "lucide-react"

const statusConfig = {
  SCHEDULED: { label: 'Scheduled', color: 'outline', icon: Clock },
  CONFIRMED: { label: 'Confirmed', color: 'default', icon: CheckCircle },
  CANCELLED: { label: 'Cancelled', color: 'secondary', icon: AlertCircle },
  COMPLETED: { label: 'Completed', color: 'default', icon: CheckCircle }
} as const

export default function DoctorAppointmentsPage() {
  const router = useRouter()
  const { user: currentUser, loading: userLoading } = useCurrentUser()
  const { data: appointmentsData, isLoading: appointmentsLoading, error } = useDoctorAppointments()
  const createAppointmentMutation = useCreateAppointment()
  const updateAppointmentMutation = useUpdateAppointment()
  const deleteAppointmentMutation = useDeleteAppointment()

  const [showCreateDialog, setShowCreateDialog] = React.useState(false)
  const [editingAppointment, setEditingAppointment] = React.useState<any>(null)

  if (userLoading || appointmentsLoading) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    )
  }

  if (!currentUser || currentUser.role !== 'DOCTOR') {
    router.push('/auth/login')
    return null
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-32">
          <p className="text-muted-foreground">Error loading appointments</p>
        </div>
      </div>
    )
  }

  const appointments = appointmentsData?.appointments || []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.scheduledAt)
    aptDate.setHours(0, 0, 0, 0)
    return aptDate.getTime() === today.getTime()
  })

  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.scheduledAt)
    aptDate.setHours(0, 0, 0, 0)
    return aptDate.getTime() >= tomorrow.getTime()
  }).slice(0, 5)

  const handleCreateAppointment = async (data: any) => {
    await createAppointmentMutation.mutateAsync(data)
    setShowCreateDialog(false)
  }

  const handleUpdateAppointment = async (data: any) => {
    if (!editingAppointment) return
    await updateAppointmentMutation.mutateAsync({
      id: editingAppointment.id,
      data,
    })
    setEditingAppointment(null)
  }

  const handleDeleteAppointment = async (id: string) => {
    await deleteAppointmentMutation.mutateAsync(id)
  }

  const getStatusBadge = (status: string) => {
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.SCHEDULED
    return (
      <Badge variant={config.color as any} className="flex items-center gap-1">
        <config.icon className="h-3 w-3" />
        {config.label}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Appointments</h1>
          <p className="text-muted-foreground">
            Manage your appointments and schedule
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Appointment</DialogTitle>
            </DialogHeader>
            <AppointmentForm
              onSave={handleCreateAppointment}
              onCancel={() => setShowCreateDialog(false)}
              isSubmitting={createAppointmentMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Today's Appointments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Appointments
          </CardTitle>
          <CardDescription>
            {format(today, 'EEEE, MMMM d, yyyy')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {todayAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No appointments for today</p>
              </div>
            ) : (
              todayAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center space-x-4">
                    <div className="flex flex-col items-center">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">
                        {format(new Date(appointment.scheduledAt), 'HH:mm')}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{appointment.patientName}</span>
                      </div>
                      {appointment.patientPhone && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          <span>{appointment.patientPhone}</span>
                        </div>
                      )}
                      {appointment.reason && (
                        <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(appointment.status)}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setEditingAppointment(appointment)}>
                          <Edit className="mr-1 h-3 w-3" />
                          Edit
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Edit Appointment</DialogTitle>
                        </DialogHeader>
                        <AppointmentForm
                          appointment={appointment}
                          onSave={handleUpdateAppointment}
                          onCancel={() => setEditingAppointment(null)}
                          isSubmitting={updateAppointmentMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-destructive">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Appointment</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete the appointment with {appointment.patientName}? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteAppointment(appointment.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Appointments */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Appointments</CardTitle>
          <CardDescription>
            Appointments scheduled for the next few days
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No upcoming appointments</p>
              </div>
            ) : (
              upcomingAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    <div className="text-center">
                      <div className="text-sm font-medium">
                        {format(new Date(appointment.scheduledAt), 'MMM').toUpperCase()}
                      </div>
                      <div className="text-lg font-bold">
                        {format(new Date(appointment.scheduledAt), 'd')}
                      </div>
                    </div>
                    <div>
                      <p className="font-medium">{appointment.patientName}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(appointment.scheduledAt), 'h:mm a')} - {appointment.reason || 'General consultation'}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(appointment.status)}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}