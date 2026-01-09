"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { User, Phone, Mail, Calendar, Edit, FileText, History, Plus, Clock, Stethoscope } from "lucide-react"

interface PatientProfileProps {
  patient: {
    id: string
    name: string
    phone: string
    email?: string
    dateOfBirth?: string
    status: "active" | "inactive"
    notes?: string
    totalVisits: number
    lastVisit?: string
    upcomingAppointment?: string
  }
  appointments?: Array<{
    id: string
    date: string
    doctor: string
    diagnosis: string
    notes: string
    status: string
  }>
  onEdit?: () => void
  onScheduleAppointment?: () => void
  onAddNote?: (note: string) => void
}

export function PatientProfile({
  patient,
  onEdit,
  onScheduleAppointment,
  onAddNote
}: PatientProfileProps) {
  const [newNote, setNewNote] = useState("")
  const [isAddingNote, setIsAddingNote] = useState(false)

  const calculateAge = (dateOfBirth: string) => {
    if (!dateOfBirth) return null
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const handleAddNote = () => {
    if (newNote.trim()) {
      onAddNote?.(newNote)
      setNewNote("")
      setIsAddingNote(false)
    }
  }

  const mockMedicalHistory = [
    {
      date: "2024-01-10",
      doctor: "Dr. María González",
      diagnosis: "Control rutinario - Hipertensión",
      notes: "Presión arterial controlada, continuar medicación actual",
      medications: ["Enalapril 10mg", "Amlodipino 5mg"]
    },
    {
      date: "2023-12-15",
      doctor: "Dr. Carlos Mendoza",
      diagnosis: "Consulta inicial",
      notes: "Paciente presenta síntomas de hipertensión, se inicia tratamiento",
      medications: ["Enalapril 10mg"]
    }
  ]

  const mockVitals = [
    { date: "2024-01-10", bp: "120/80", weight: "75 kg", height: "1.75 m" },
    { date: "2023-12-15", bp: "140/90", weight: "76 kg", height: "1.75 m" }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
            <User className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">{patient.name}</h1>
            <div className="flex items-center space-x-4 text-muted-foreground">
              <span>
                {patient.dateOfBirth && calculateAge(patient.dateOfBirth)
                  ? `${calculateAge(patient.dateOfBirth)} years old`
                  : "Age not specified"
                }
              </span>
              <Badge variant={patient.status === "active" ? "default" : "secondary"}>
                {patient.status}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex space-x-2">
          {onEdit && (
            <Button variant="outline" onClick={onEdit}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
          )}
          {onScheduleAppointment && (
            <Button onClick={onScheduleAppointment}>
              <Calendar className="mr-2 h-4 w-4" />
              Schedule Appointment
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{patient.phone}</span>
            </div>
            {patient.email && (
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{patient.email}</span>
              </div>
            )}
            {patient.dateOfBirth && (
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{new Date(patient.dateOfBirth).toLocaleDateString()}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Visit Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Visits:</span>
              <span className="font-medium">{patient.totalVisits}</span>
            </div>
            {patient.lastVisit && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Visit:</span>
                <span className="font-medium">{patient.lastVisit}</span>
              </div>
            )}
            {patient.upcomingAppointment && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Next Appointment:</span>
                <span className="font-medium text-blue-600">{patient.upcomingAppointment}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start">
              <FileText className="mr-2 h-4 w-4" />
              View Medical Records
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <History className="mr-2 h-4 w-4" />
              Appointment History
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => setIsAddingNote(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Note
            </Button>
          </CardContent>
        </Card>
      </div>

      {patient.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Medical Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{patient.notes}</p>
          </CardContent>
        </Card>
      )}

      {isAddingNote && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Add Medical Note</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="note">Note</Label>
              <textarea
                id="note"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Enter medical note..."
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                rows={3}
              />
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleAddNote}>
                <Plus className="mr-2 h-4 w-4" />
                Add Note
              </Button>
              <Button variant="outline" onClick={() => setIsAddingNote(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Medical History</CardTitle>
            <CardDescription>Latest consultations and diagnoses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockMedicalHistory.map((visit, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{visit.date}</span>
                    <Badge variant="outline">{visit.doctor}</Badge>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium text-blue-600">Diagnosis: </span>
                      <span className="text-sm">{visit.diagnosis}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium">Notes: </span>
                      <span className="text-sm text-muted-foreground">{visit.notes}</span>
                    </div>
                    {visit.medications.length > 0 && (
                      <div>
                        <span className="text-sm font-medium">Medications: </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {visit.medications.map((med, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {med}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Vital Signs History</CardTitle>
            <CardDescription>Recent measurements and vitals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockVitals.map((vital, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{vital.date}</span>
                    <Stethoscope className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Blood Pressure:</span>
                      <p className="font-medium">{vital.bp}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Weight:</span>
                      <p className="font-medium">{vital.weight}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Height:</span>
                      <p className="font-medium">{vital.height}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upcoming Appointments</CardTitle>
          <CardDescription>Scheduled future visits</CardDescription>
        </CardHeader>
        <CardContent>
          {patient.upcomingAppointment ? (
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium">{patient.upcomingAppointment}</p>
                    <p className="text-sm text-muted-foreground">Next scheduled appointment</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    Reschedule
                  </Button>
                  <Button variant="outline" size="sm">
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No upcoming appointments</h3>
              <p className="text-muted-foreground mb-4">Schedule a new appointment for this patient</p>
              {onScheduleAppointment && (
                <Button onClick={onScheduleAppointment}>
                  <Plus className="mr-2 h-4 w-4" />
                  Schedule Appointment
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}