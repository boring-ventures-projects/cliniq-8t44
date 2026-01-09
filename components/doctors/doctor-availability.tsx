"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle, User } from "lucide-react"

interface TimeSlot {
  time: string
  isAvailable: boolean
  isBooked: boolean
  patientName?: string
  appointmentType?: string
}

interface DoctorAvailabilityProps {
  doctorId: string
  doctorName: string
  date: string
  onDateChange?: (date: string) => void
  onBookSlot?: (time: string) => void
}

export function DoctorAvailability({
  doctorId,
  doctorName,
  date,
  onDateChange,
  onBookSlot
}: DoctorAvailabilityProps) {
  // Mock data - in real app, this would come from API
  const [timeSlots] = useState<TimeSlot[]>([
    { time: "08:00", isAvailable: true, isBooked: false },
    { time: "08:30", isAvailable: true, isBooked: false },
    { time: "09:00", isAvailable: false, isBooked: true, patientName: "Juan Pérez", appointmentType: "Control rutinario" },
    { time: "09:30", isAvailable: false, isBooked: true, patientName: "Ana López", appointmentType: "Consulta inicial" },
    { time: "10:00", isAvailable: true, isBooked: false },
    { time: "10:30", isAvailable: true, isBooked: false },
    { time: "11:00", isAvailable: false, isBooked: true, patientName: "Luis Martín", appointmentType: "Seguimiento" },
    { time: "11:30", isAvailable: true, isBooked: false },
    { time: "12:00", isAvailable: false, isBooked: false }, // Lunch break
    { time: "12:30", isAvailable: false, isBooked: false }, // Lunch break
    { time: "13:00", isAvailable: false, isBooked: false }, // Lunch break
    { time: "13:30", isAvailable: false, isBooked: false }, // Lunch break
    { time: "14:00", isAvailable: true, isBooked: false },
    { time: "14:30", isAvailable: true, isBooked: false },
    { time: "15:00", isAvailable: false, isBooked: true, patientName: "Carmen Quispe", appointmentType: "Primera consulta" },
    { time: "15:30", isAvailable: true, isBooked: false },
    { time: "16:00", isAvailable: true, isBooked: false },
    { time: "16:30", isAvailable: true, isBooked: false },
    { time: "17:00", isAvailable: true, isBooked: false },
    { time: "17:30", isAvailable: false, isBooked: false }, // End of day
  ])

  const availableSlots = timeSlots.filter(slot => slot.isAvailable && !slot.isBooked)
  const bookedSlots = timeSlots.filter(slot => slot.isBooked)
  const totalSlots = timeSlots.filter(slot => slot.isAvailable || slot.isBooked)

  const getSlotStatus = (slot: TimeSlot) => {
    if (slot.isBooked) return "booked"
    if (slot.isAvailable) return "available"
    return "unavailable"
  }

  const getSlotColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800 border-green-200"
      case "booked": return "bg-blue-100 text-blue-800 border-blue-200"
      case "unavailable": return "bg-gray-100 text-gray-500 border-gray-200"
      default: return "bg-gray-100 text-gray-500 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "available": return <CheckCircle className="h-4 w-4" />
      case "booked": return <User className="h-4 w-4" />
      case "unavailable": return <XCircle className="h-4 w-4" />
      default: return <AlertCircle className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Availability - {doctorName}</h2>
          <p className="text-muted-foreground">
            {new Date(date).toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="date"
            value={date}
            onChange={(e) => onDateChange?.(e.target.value)}
            className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Slots</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{availableSlots.length}</div>
            <p className="text-xs text-muted-foreground">Ready for booking</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Booked Slots</CardTitle>
            <User className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{bookedSlots.length}</div>
            <p className="text-xs text-muted-foreground">Appointments scheduled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilization</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalSlots.length > 0 ? Math.round((bookedSlots.length / totalSlots.length) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Schedule filled</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Time Slots</CardTitle>
          <CardDescription>Click on available slots to book appointments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-4 lg:grid-cols-6">
            {timeSlots.map((slot) => {
              const status = getSlotStatus(slot)
              return (
                <div
                  key={slot.time}
                  className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${getSlotColor(status)} ${
                    status === "available" ? "hover:bg-green-200" : ""
                  }`}
                  onClick={() => status === "available" && onBookSlot?.(slot.time)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{slot.time}</span>
                    {getStatusIcon(status)}
                  </div>

                  {slot.isBooked && slot.patientName && (
                    <div className="text-xs">
                      <p className="font-medium truncate">{slot.patientName}</p>
                      <p className="text-muted-foreground truncate">{slot.appointmentType}</p>
                    </div>
                  )}

                  {status === "available" && (
                    <p className="text-xs text-muted-foreground">Available</p>
                  )}

                  {status === "unavailable" && !slot.isBooked && (
                    <p className="text-xs text-muted-foreground">
                      {slot.time >= "12:00" && slot.time <= "13:30" ? "Lunch" : "Off"}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Today&apos;s Schedule</CardTitle>
            <CardDescription>Confirmed appointments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {bookedSlots.map((slot) => (
                <div key={slot.time} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">{slot.time}</span>
                      <Clock className="h-3 w-3 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">{slot.patientName}</p>
                      <p className="text-sm text-muted-foreground">{slot.appointmentType}</p>
                    </div>
                  </div>
                  <Badge variant="outline">Confirmed</Badge>
                </div>
              ))}
              {bookedSlots.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No appointments scheduled</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>Common availability tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <Clock className="mr-2 h-4 w-4" />
                Block Time Off
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="mr-2 h-4 w-4" />
                Extend Hours
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <CheckCircle className="mr-2 h-4 w-4" />
                Mark as Available
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <XCircle className="mr-2 h-4 w-4" />
                Emergency Block
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-100 border border-green-200 rounded"></div>
              <span className="text-sm">Available for booking</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-100 border border-blue-200 rounded"></div>
              <span className="text-sm">Booked appointment</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-100 border border-gray-200 rounded"></div>
              <span className="text-sm">Unavailable/Break time</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}