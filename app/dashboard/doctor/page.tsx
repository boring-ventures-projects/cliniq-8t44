import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Users, CheckCircle, AlertCircle, Plus, Bell } from "lucide-react"

export default function DoctorDashboard() {
  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Welcome, Dr. María González</h2>
          <p className="text-muted-foreground">Cardiología - Clínica San Rafael</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Bell className="mr-2 h-4 w-4" />
            Notifications
          </Button>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Note
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">2 completed, 6 pending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Appointment</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">11:30</div>
            <p className="text-xs text-muted-foreground">Roberto Silva - Follow up</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">42</div>
            <p className="text-xs text-muted-foreground">Total patient consultations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rating</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.9</div>
            <p className="text-xs text-muted-foreground">Patient satisfaction</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Monday, January 15, 2024</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  time: "09:00",
                  patient: "Juan Pérez",
                  type: "Control rutinario",
                  status: "completed",
                  duration: "30 min"
                },
                {
                  time: "09:30",
                  patient: "Ana López",
                  type: "Consulta inicial",
                  status: "completed",
                  duration: "45 min"
                },
                {
                  time: "10:30",
                  patient: "Luis Martín",
                  type: "Seguimiento",
                  status: "in-progress",
                  duration: "30 min"
                },
                {
                  time: "11:30",
                  patient: "Roberto Silva",
                  type: "Control postoperatorio",
                  status: "scheduled",
                  duration: "30 min"
                },
                {
                  time: "12:00",
                  patient: "Carmen Quispe",
                  type: "Consulta urgente",
                  status: "scheduled",
                  duration: "30 min"
                },
                {
                  time: "14:00",
                  patient: "Pedro Mamani",
                  type: "Primera consulta",
                  status: "scheduled",
                  duration: "45 min"
                },
              ].map((appointment, i) => (
                <div key={i} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="text-center">
                      <div className="font-medium text-sm">{appointment.time}</div>
                      <div className="text-xs text-muted-foreground">{appointment.duration}</div>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-sm font-medium">{appointment.patient}</p>
                      <p className="text-xs text-muted-foreground">{appointment.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={
                      appointment.status === "completed" ? "default" :
                      appointment.status === "in-progress" ? "destructive" : "outline"
                    }>
                      {appointment.status}
                    </Badge>
                    <Button variant="outline" size="sm">
                      {appointment.status === "scheduled" ? "Start" : "View"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="mr-2 h-4 w-4" />
                View My Schedule
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Users className="mr-2 h-4 w-4" />
                Patient History
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Clock className="mr-2 h-4 w-4" />
                Set Availability
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <AlertCircle className="mr-2 h-4 w-4" />
                Emergency Protocols
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>This Week's Summary</CardTitle>
            <CardDescription>Performance overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Appointments Completed</span>
                <span className="text-sm">38/42</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Average Duration</span>
                <span className="text-sm">32 minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Patient Satisfaction</span>
                <Badge className="bg-green-100 text-green-800">4.9/5</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">On-time Rate</span>
                <span className="text-sm">95%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming This Week</CardTitle>
            <CardDescription>Schedule preview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { day: "Tomorrow", appointments: 9, highlight: "Full day" },
                { day: "Wednesday", appointments: 7, highlight: "Morning free" },
                { day: "Thursday", appointments: 10, highlight: "Busy day" },
                { day: "Friday", appointments: 8, highlight: "Normal load" },
                { day: "Saturday", appointments: 4, highlight: "Half day" },
              ].map((day, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{day.day}</p>
                    <p className="text-xs text-muted-foreground">{day.appointments} appointments</p>
                  </div>
                  <Badge variant="outline">{day.highlight}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Notifications</CardTitle>
            <CardDescription>Important updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  type: "reminder",
                  message: "Roberto Silva appointment in 15 minutes",
                  time: "5 min ago",
                  urgent: true
                },
                {
                  type: "booking",
                  message: "New booking for tomorrow 14:30",
                  time: "1 hour ago",
                  urgent: false
                },
                {
                  type: "system",
                  message: "Patient notes updated for Ana López",
                  time: "2 hours ago",
                  urgent: false
                },
                {
                  type: "cancellation",
                  message: "Appointment cancelled - 15:30 slot available",
                  time: "3 hours ago",
                  urgent: false
                },
              ].map((notification, i) => (
                <div key={i} className="flex items-start space-x-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    notification.urgent ? "bg-red-500" : "bg-blue-500"
                  }`} />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm">{notification.message}</p>
                    <p className="text-xs text-muted-foreground">{notification.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}