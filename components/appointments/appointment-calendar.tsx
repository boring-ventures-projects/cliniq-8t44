"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, ChevronLeft, ChevronRight, Filter, Plus, User, Clock } from "lucide-react"

interface CalendarAppointment {
  id: string
  patientName: string
  doctorName: string
  time: string
  duration: number
  status: "SCHEDULED" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "NO_SHOW"
  notes?: string
}

interface AppointmentCalendarProps {
  appointments?: CalendarAppointment[]
  onAppointmentClick?: (appointment: CalendarAppointment) => void
  onAddAppointment?: (date: string, time: string) => void
}

export function AppointmentCalendar({
  appointments = [],
  onAppointmentClick,
  onAddAppointment
}: AppointmentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("week")

  // Mock appointments for demonstration
  const mockAppointments: CalendarAppointment[] = [
    {
      id: "1",
      patientName: "Juan Pérez",
      doctorName: "Dr. María González",
      time: "09:00",
      duration: 30,
      status: "CONFIRMED",
      notes: "Control rutinario"
    },
    {
      id: "2",
      patientName: "Ana López",
      doctorName: "Dr. María González",
      time: "09:30",
      duration: 45,
      status: "CONFIRMED",
      notes: "Consulta inicial"
    },
    {
      id: "3",
      patientName: "Luis Martín",
      doctorName: "Dr. Carlos Mendoza",
      time: "10:00",
      duration: 30,
      status: "SCHEDULED",
      notes: "Seguimiento"
    },
    {
      id: "4",
      patientName: "Carmen Quispe",
      doctorName: "Dr. Ana Vargas",
      time: "11:00",
      duration: 30,
      status: "IN_PROGRESS",
      notes: "Pediatría"
    },
    {
      id: "5",
      patientName: "Roberto Silva",
      doctorName: "Dr. María González",
      time: "14:00",
      duration: 30,
      status: "COMPLETED",
      notes: "Control cardiológico"
    }
  ]

  const allAppointments = [...appointments, ...mockAppointments]

  const timeSlots = [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
    "16:00", "16:30", "17:00", "17:30", "18:00"
  ]

  const doctors = [
    "Dr. María González",
    "Dr. Carlos Mendoza",
    "Dr. Ana Vargas",
    "Dr. Luis Rojas"
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SCHEDULED": return "outline"
      case "CONFIRMED": return "default"
      case "IN_PROGRESS": return "destructive"
      case "COMPLETED": return "default"
      case "CANCELLED": return "secondary"
      case "NO_SHOW": return "destructive"
      default: return "outline"
    }
  }

  const getWeekDays = () => {
    const start = new Date(currentDate)
    start.setDate(start.getDate() - start.getDay() + 1) // Start from Monday

    const days = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      days.push(day)
    }
    return days
  }

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + (direction === "next" ? 7 : -7))
    setCurrentDate(newDate)
  }

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0]
  }

  const getAppointmentsForDay = (date: Date) => {
    formatDate(date)
    return allAppointments.filter(() =>
      // In real app, you'd compare actual dates
      true // For demo, show all appointments on current day
    )
  }

  const getAppointmentAtTime = (doctor: string, time: string) => {
    return allAppointments.find(apt =>
      apt.doctorName === doctor && apt.time === time
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <h2 className="text-2xl font-bold">Appointment Calendar</h2>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant={viewMode === "day" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("day")}
            >
              Day
            </Button>
            <Button
              variant={viewMode === "week" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("week")}
            >
              Week
            </Button>
            <Button
              variant={viewMode === "month" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("month")}
            >
              Month
            </Button>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button onClick={() => onAddAppointment?.(formatDate(currentDate), "09:00")}>
            <Plus className="mr-2 h-4 w-4" />
            New Appointment
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => navigateWeek("prev")}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h3 className="text-lg font-medium">
            {currentDate.toLocaleDateString('es-ES', {
              month: 'long',
              year: 'numeric',
              day: 'numeric'
            })}
          </h3>
          <Button variant="outline" size="sm" onClick={() => navigateWeek("next")}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
          Today
        </Button>
      </div>

      {viewMode === "week" && (
        <Card>
          <CardHeader>
            <CardTitle>Week View</CardTitle>
            <CardDescription>
              {getWeekDays()[0].toLocaleDateString()} - {getWeekDays()[6].toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <div className="grid grid-cols-8 gap-1 min-w-[800px]">
                {/* Header */}
                <div className="p-2 border-b font-medium">Time</div>
                {doctors.map((doctor) => (
                  <div key={doctor} className="p-2 border-b font-medium text-center">
                    {doctor}
                  </div>
                ))}

                {/* Time slots */}
                {timeSlots.map((time) => (
                  <React.Fragment key={time}>
                    <div className="p-2 text-sm text-muted-foreground border-r">
                      {time}
                    </div>
                    {doctors.map((doctor) => {
                      const appointment = getAppointmentAtTime(doctor, time)
                      return (
                        <div
                          key={`${doctor}-${time}`}
                          className="p-1 border-b border-r min-h-[60px] hover:bg-muted/50 cursor-pointer"
                          onClick={() => !appointment && onAddAppointment?.(formatDate(currentDate), time)}
                        >
                          {appointment && (
                            <div
                              className="bg-background border rounded p-2 text-xs hover:shadow-sm cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation()
                                onAppointmentClick?.(appointment)
                              }}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium truncate">{appointment.patientName}</span>
                                <Badge variant={getStatusColor(appointment.status)} className="text-xs">
                                  {appointment.status}
                                </Badge>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Clock className="h-3 w-3 text-muted-foreground" />
                                <span className="text-muted-foreground">{appointment.duration}m</span>
                              </div>
                              {appointment.notes && (
                                <p className="text-muted-foreground truncate mt-1">
                                  {appointment.notes}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === "day" && (
        <Card>
          <CardHeader>
            <CardTitle>Day View</CardTitle>
            <CardDescription>
              {currentDate.toLocaleDateString('es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {allAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => onAppointmentClick?.(appointment)}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="font-medium">{appointment.time}</div>
                      <div className="text-xs text-muted-foreground">
                        {appointment.duration}m
                      </div>
                    </div>
                    <div>
                      <p className="font-medium">{appointment.patientName}</p>
                      <p className="text-sm text-muted-foreground">{appointment.doctorName}</p>
                      {appointment.notes && (
                        <p className="text-sm text-muted-foreground italic">{appointment.notes}</p>
                      )}
                    </div>
                  </div>
                  <Badge variant={getStatusColor(appointment.status)}>
                    {appointment.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Today&apos;s Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Total Appointments:</span>
                <span className="font-medium">{allAppointments.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Confirmed:</span>
                <span className="font-medium text-green-600">
                  {allAppointments.filter(a => a.status === "CONFIRMED").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">In Progress:</span>
                <span className="font-medium text-blue-600">
                  {allAppointments.filter(a => a.status === "IN_PROGRESS").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Completed:</span>
                <span className="font-medium text-gray-600">
                  {allAppointments.filter(a => a.status === "COMPLETED").length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" />
                Quick Book
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <User className="mr-2 h-4 w-4" />
                Find Patient
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="mr-2 h-4 w-4" />
                Check Availability
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Clock className="mr-2 h-4 w-4" />
                Reschedule
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Status Legend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Scheduled</span>
                <Badge variant="outline">Scheduled</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Confirmed</span>
                <Badge variant="default">Confirmed</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">In Progress</span>
                <Badge variant="destructive">In Progress</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Completed</span>
                <Badge variant="default">Completed</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// React import needed for Fragment
import React from "react"