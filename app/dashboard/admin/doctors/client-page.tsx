'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  User,
  Clock,
  Calendar,
  Stethoscope,
  Mail,
  Phone,
  Plus,
  Settings,
  Search,
  Edit,
  Trash2,
  Loader2
} from 'lucide-react'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { useDoctors, useDeleteDoctor } from '@/lib/hooks/api/use-doctors-api'
import { DoctorForm } from '@/components/doctors/doctor-form'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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

import type { DoctorWithSchedules } from '@/lib/types'

type Doctor = DoctorWithSchedules & {
  status?: string
  todayAppointments?: number
  nextAvailable?: string
  workingHours?: string
  experience?: string
  rating?: number
}

export default function ClinicDoctorsClientPage() {
  const { user: currentUser, loading: userLoading } = useCurrentUser()
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [deleteDoctor, setDeleteDoctor] = useState<Doctor | null>(null)

  // Fetch doctors for current user's organization
  const {
    data: doctorsData,
    isLoading: doctorsLoading,
    error: doctorsError
  } = useDoctors({
    organizationId: currentUser?.organizationId || undefined,
    search: search || undefined
  })

  const deleteDocturMutation = useDeleteDoctor()

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getStatusColor = (status: string = 'unknown') => {
    switch (status) {
      case "available": return "default"
      case "busy": return "destructive"
      case "off": return "secondary"
      default: return "outline"
    }
  }

  const getStatusText = (status: string = 'unknown') => {
    switch (status) {
      case "available": return "Available"
      case "busy": return "Busy"
      case "off": return "Off Duty"
      default: return "Unknown"
    }
  }

  const handleDeleteDoctor = async (doctor: Doctor) => {
    try {
      await deleteDocturMutation.mutateAsync(doctor.id)
      setDeleteDoctor(null)
    } catch (error) {
      // Error is already handled by the mutation
      console.error('Delete failed:', error)
    }
  }

  if (userLoading) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    )
  }

  if (!currentUser || currentUser.role !== 'CLINIC_ADMIN') {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-center h-32">
          <p className="text-muted-foreground">Access denied</p>
        </div>
      </div>
    )
  }

  const doctors = doctorsData?.data || []
  const availableDoctors = doctors.filter(d => d.status === 'available').length

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Doctors</h2>
          <p className="text-muted-foreground">Manage medical staff and schedules</p>
        </div>
        <div className="flex space-x-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search doctors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 w-64"
            />
          </div>
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Manage Schedules
          </Button>
          <Button onClick={() => {
            setSelectedDoctor(null)
            setShowForm(true)
          }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Doctor
          </Button>
        </div>
      </div>

      {doctorsError && (
        <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
          Error loading doctors: {doctorsError.message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctors</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctors.length}</div>
            <p className="text-xs text-muted-foreground">Active medical staff</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Now</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableDoctors}</div>
            <p className="text-xs text-muted-foreground">Ready for appointments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Load</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {doctors.reduce((sum, d) => sum + (d.todayAppointments || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">Total appointments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8</div>
            <p className="text-xs text-muted-foreground">Patient satisfaction</p>
          </CardContent>
        </Card>
      </div>

      {doctorsLoading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="text-xs">
                        {getInitials(doctor.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{doctor.name}</CardTitle>
                      <div className="flex items-center space-x-2">
                        <Stethoscope className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{doctor.specialization}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant={getStatusColor(doctor.status)}>
                    {getStatusText(doctor.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{doctor.user?.email || doctor.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{doctor.phone || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">License:</span>
                      <span className="font-medium">{doctor.licenseNumber || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Experience:</span>
                      <span className="font-medium">{doctor.experience || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="font-medium">{doctor.todayAppointments || 0}</div>
                      <div className="text-muted-foreground">Today</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">{doctor.rating || 'N/A'}</div>
                      <div className="text-muted-foreground">Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-xs">{doctor.nextAvailable || 'N/A'}</div>
                      <div className="text-muted-foreground">Next Available</div>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium">Working Hours</span>
                    <span className="text-sm text-muted-foreground">{doctor.workingHours || 'N/A'}</span>
                  </div>

                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Calendar className="mr-2 h-4 w-4" />
                      Schedule
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setSelectedDoctor(doctor)
                        setShowForm(true)
                      }}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setDeleteDoctor(doctor)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Doctor Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedDoctor ? 'Edit Doctor' : 'Add New Doctor'}
            </DialogTitle>
          </DialogHeader>
          <DoctorForm
            doctor={selectedDoctor || undefined}
            onSave={async () => {
              // This will be handled by the form component using mutations
              setShowForm(false)
              setSelectedDoctor(null)
            }}
            onCancel={() => {
              setShowForm(false)
              setSelectedDoctor(null)
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteDoctor} onOpenChange={() => setDeleteDoctor(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Doctor</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete Dr. {deleteDoctor?.name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDoctor && handleDeleteDoctor(deleteDoctor)}
              disabled={deleteDocturMutation.isPending}
            >
              {deleteDocturMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}