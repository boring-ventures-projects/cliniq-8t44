import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Calendar, Clock, User, Phone, Filter } from "lucide-react"

export default function AppointmentsPage() {
  const appointments = [
    {
      id: "1",
      time: "09:00",
      date: "2024-01-15",
      patient: {
        name: "Juan Pérez",
        phone: "+591 7 123-4567",
        age: 35
      },
      doctor: "Dr. María González",
      specialty: "Cardiología",
      status: "scheduled",
      notes: "Control rutinario",
      source: "whatsapp"
    },
    {
      id: "2",
      time: "09:30",
      date: "2024-01-15",
      patient: {
        name: "Ana López",
        phone: "+591 7 234-5678",
        age: 28
      },
      doctor: "Dr. María González",
      specialty: "Cardiología",
      status: "in-progress",
      notes: "Consulta inicial",
      source: "manual"
    },
    {
      id: "3",
      time: "10:00",
      date: "2024-01-15",
      patient: {
        name: "Luis Martín",
        phone: "+591 7 345-6789",
        age: 42
      },
      doctor: "Dr. Carlos Mendoza",
      specialty: "Medicina General",
      status: "scheduled",
      notes: "Síntomas respiratorios",
      source: "whatsapp"
    },
    {
      id: "4",
      time: "10:30",
      date: "2024-01-15",
      patient: {
        name: "Sofia García",
        phone: "+591 7 456-7890",
        age: 8
      },
      doctor: "Dr. Ana Vargas",
      specialty: "Pediatría",
      status: "completed",
      notes: "Vacunación",
      source: "manual"
    },
    {
      id: "5",
      time: "11:00",
      date: "2024-01-15",
      patient: {
        name: "Roberto Silva",
        phone: "+591 7 567-8901",
        age: 55
      },
      doctor: "Dr. María González",
      specialty: "Cardiología",
      status: "cancelled",
      notes: "Cancelado por el paciente",
      source: "whatsapp"
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled": return "outline"
      case "in-progress": return "destructive"
      case "completed": return "default"
      case "cancelled": return "secondary"
      default: return "outline"
    }
  }

  const getSourceBadge = (source: string) => {
    return source === "whatsapp"
      ? <Badge variant="outline" className="text-green-600 border-green-600">WhatsApp</Badge>
      : <Badge variant="outline">Manual</Badge>
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Appointments</h2>
          <p className="text-muted-foreground">Manage all patient appointments</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Appointment
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Total</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">47</div>
            <p className="text-xs text-muted-foreground">+2 from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">WhatsApp Bookings</CardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">29</div>
            <p className="text-xs text-muted-foreground">62% of total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-muted-foreground">Above average</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today's Appointments</CardTitle>
          <CardDescription>January 15, 2024</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-medium">{appointment.time}</span>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-medium">{appointment.patient.name}</h3>
                      <span className="text-sm text-muted-foreground">({appointment.patient.age} años)</span>
                      {getSourceBadge(appointment.source)}
                    </div>
                    <p className="text-sm text-muted-foreground">{appointment.patient.phone}</p>
                    <p className="text-sm text-muted-foreground">{appointment.doctor} - {appointment.specialty}</p>
                    {appointment.notes && (
                      <p className="text-sm text-muted-foreground italic mt-1">{appointment.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Badge variant={getStatusColor(appointment.status)}>
                    {appointment.status}
                  </Badge>

                  <div className="flex space-x-1">
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming This Week</CardTitle>
            <CardDescription>Next 7 days schedule overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { day: "Tomorrow", count: 42, available: 8 },
                { day: "Wednesday", count: 38, available: 12 },
                { day: "Thursday", count: 45, available: 5 },
                { day: "Friday", count: 41, available: 9 },
                { day: "Saturday", count: 28, available: 22 },
              ].map((day, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{day.day}</p>
                    <p className="text-xs text-muted-foreground">{day.count} scheduled</p>
                  </div>
                  <Badge variant="outline">{day.available} slots available</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Today's performance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Average Wait Time</span>
                <span className="text-sm">12 minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">No-show Rate</span>
                <span className="text-sm">8%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Same-day Bookings</span>
                <span className="text-sm">23%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Patient Satisfaction</span>
                <Badge className="bg-green-100 text-green-800">4.8/5</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}