import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Activity, DollarSign, Users, Calendar, Building2 } from "lucide-react"

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Analytics</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$45,231.89</div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +20.1% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Organizations</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +3 new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              +12 from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4,832</div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
              -2% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Monthly Revenue Trend</CardTitle>
            <CardDescription>Revenue growth across all organizations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
              <div className="text-center">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Revenue Chart Placeholder</p>
                <p className="text-xs text-muted-foreground">Chart component would be integrated here</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Top Performing Organizations</CardTitle>
            <CardDescription>By monthly revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Clínica San Rafael", revenue: "$12,450", growth: "+25%", trend: "up" },
                { name: "Centro Médico La Paz", revenue: "$9,876", growth: "+18%", trend: "up" },
                { name: "Policlínico Central", revenue: "$7,234", growth: "-5%", trend: "down" },
                { name: "Hospital Santa María", revenue: "$6,890", growth: "+12%", trend: "up" },
                { name: "Clínica del Sur", revenue: "$5,432", growth: "+8%", trend: "up" },
              ].map((org, i) => (
                <div key={i} className="flex items-center">
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{org.name}</p>
                    <p className="text-sm text-muted-foreground">{org.revenue}</p>
                  </div>
                  <div className="ml-auto flex items-center space-x-1">
                    {org.trend === "up" ? (
                      <TrendingUp className="h-3 w-3 text-green-500" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    )}
                    <span className={`text-xs font-medium ${
                      org.trend === "up" ? "text-green-600" : "text-red-600"
                    }`}>
                      {org.growth}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Appointment Distribution</CardTitle>
            <CardDescription>By specialization this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { specialty: "Medicina General", count: 1234, percentage: 35 },
                { specialty: "Cardiología", count: 876, percentage: 25 },
                { specialty: "Pediatría", count: 654, percentage: 18 },
                { specialty: "Ginecología", count: 432, percentage: 12 },
                { specialty: "Dermatología", count: 210, percentage: 6 },
                { specialty: "Otros", count: 144, percentage: 4 },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{item.specialty}</span>
                      <span className="text-sm text-muted-foreground">{item.count}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 mt-1">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Usage Stats</CardTitle>
            <CardDescription>Platform engagement metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Daily Active Users</span>
                <span className="text-sm">847</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">WhatsApp Bookings</span>
                <Badge variant="outline">1,234 (65%)</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Manual Bookings</span>
                <Badge variant="outline">678 (35%)</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Average Session</span>
                <span className="text-sm">24m 15s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Mobile Usage</span>
                <span className="text-sm">73%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Chatbot Performance</CardTitle>
            <CardDescription>WhatsApp automation metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Success Rate</span>
                <Badge className="bg-green-100 text-green-800">94.2%</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Avg Response Time</span>
                <span className="text-sm">1.3s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Messages Processed</span>
                <span className="text-sm">8,456</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Auto-Booked</span>
                <Badge variant="outline">1,234 (78%)</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium">Escalated to Human</span>
                <span className="text-sm">234 (15%)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}