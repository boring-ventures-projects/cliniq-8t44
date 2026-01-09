"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar, Clock, Save, Plus, Settings } from "lucide-react"

interface DoctorSchedule {
  id?: string
  dayOfWeek: number // 0-6 (Sunday-Saturday)
  startTime: string
  endTime: string
  isActive: boolean
}

interface DoctorScheduleProps {
  doctorName: string
  schedules?: DoctorSchedule[]
  onSave?: (schedules: DoctorSchedule[]) => void
}

export function DoctorScheduleComponent({
  doctorName,
  schedules = [],
  onSave
}: DoctorScheduleProps) {
  const weekDays = [
    { value: 1, label: "Monday", short: "Mon" },
    { value: 2, label: "Tuesday", short: "Tue" },
    { value: 3, label: "Wednesday", short: "Wed" },
    { value: 4, label: "Thursday", short: "Thu" },
    { value: 5, label: "Friday", short: "Fri" },
    { value: 6, label: "Saturday", short: "Sat" },
    { value: 0, label: "Sunday", short: "Sun" }
  ]

  const [doctorSchedules, setDoctorSchedules] = useState<DoctorSchedule[]>(
    schedules.length > 0 ? schedules : weekDays.map(day => ({
      dayOfWeek: day.value,
      startTime: "09:00",
      endTime: "17:00",
      isActive: day.value >= 1 && day.value <= 5 // Default: Monday to Friday
    }))
  )

  const [isLoading, setIsLoading] = useState(false)

  const updateSchedule = (dayOfWeek: number, field: keyof DoctorSchedule, value: any) => {
    setDoctorSchedules(prev =>
      prev.map(schedule =>
        schedule.dayOfWeek === dayOfWeek
          ? { ...schedule, [field]: value }
          : schedule
      )
    )
  }

  const getScheduleForDay = (dayOfWeek: number) => {
    return doctorSchedules.find(s => s.dayOfWeek === dayOfWeek) ||
           { dayOfWeek, startTime: "09:00", endTime: "17:00", isActive: false }
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      onSave?.(doctorSchedules)
    } catch (error) {
      console.error("Error saving schedule:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const copyToAllDays = (sourceDay: number) => {
    const sourceSchedule = getScheduleForDay(sourceDay)
    setDoctorSchedules(prev =>
      prev.map(schedule => ({
        ...schedule,
        startTime: sourceSchedule.startTime,
        endTime: sourceSchedule.endTime,
        isActive: sourceSchedule.isActive
      }))
    )
  }

  const toggleAllDays = (isActive: boolean) => {
    setDoctorSchedules(prev =>
      prev.map(schedule => ({ ...schedule, isActive }))
    )
  }

  const activeSchedules = doctorSchedules.filter(s => s.isActive)
  const totalHours = activeSchedules.reduce((total, schedule) => {
    const start = new Date(`2000-01-01T${schedule.startTime}:00`)
    const end = new Date(`2000-01-01T${schedule.endTime}:00`)
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    return total + hours
  }, 0)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <CardTitle>Schedule for {doctorName}</CardTitle>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={() => toggleAllDays(true)}>
                Enable All
              </Button>
              <Button variant="outline" size="sm" onClick={() => toggleAllDays(false)}>
                Disable All
              </Button>
            </div>
          </div>
          <CardDescription>
            Configure working hours for each day of the week
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {weekDays.map((day) => {
            const schedule = getScheduleForDay(day.value)
            return (
              <div key={day.value} className="grid grid-cols-12 gap-4 items-center p-3 border rounded-lg">
                <div className="col-span-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={schedule.isActive}
                      onCheckedChange={(checked) =>
                        updateSchedule(day.value, "isActive", checked)
                      }
                    />
                    <Label className="font-medium">{day.label}</Label>
                  </div>
                </div>

                <div className="col-span-3">
                  <Label htmlFor={`start-${day.value}`} className="text-xs text-muted-foreground">
                    Start Time
                  </Label>
                  <Input
                    id={`start-${day.value}`}
                    type="time"
                    value={schedule.startTime}
                    onChange={(e) => updateSchedule(day.value, "startTime", e.target.value)}
                    disabled={!schedule.isActive}
                    className="mt-1"
                  />
                </div>

                <div className="col-span-3">
                  <Label htmlFor={`end-${day.value}`} className="text-xs text-muted-foreground">
                    End Time
                  </Label>
                  <Input
                    id={`end-${day.value}`}
                    type="time"
                    value={schedule.endTime}
                    onChange={(e) => updateSchedule(day.value, "endTime", e.target.value)}
                    disabled={!schedule.isActive}
                    className="mt-1"
                  />
                </div>

                <div className="col-span-2">
                  {schedule.isActive && (
                    <Badge variant="outline">
                      {(() => {
                        const start = new Date(`2000-01-01T${schedule.startTime}:00`)
                        const end = new Date(`2000-01-01T${schedule.endTime}:00`)
                        const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
                        return `${hours}h`
                      })()}
                    </Badge>
                  )}
                </div>

                <div className="col-span-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToAllDays(day.value)}
                    disabled={!schedule.isActive}
                  >
                    Copy to All
                  </Button>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Weekly Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Working Days:</span>
                <span className="font-medium">{activeSchedules.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Hours:</span>
                <span className="font-medium">{totalHours}h/week</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Avg Hours/Day:</span>
                <span className="font-medium">
                  {activeSchedules.length > 0 ? (totalHours / activeSchedules.length).toFixed(1) : 0}h
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Quick Templates</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  setDoctorSchedules(prev =>
                    prev.map(schedule => ({
                      ...schedule,
                      startTime: "09:00",
                      endTime: "17:00",
                      isActive: schedule.dayOfWeek >= 1 && schedule.dayOfWeek <= 5
                    }))
                  )
                }}
              >
                Standard (9-5, Mon-Fri)
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  setDoctorSchedules(prev =>
                    prev.map(schedule => ({
                      ...schedule,
                      startTime: "08:00",
                      endTime: "14:00",
                      isActive: schedule.dayOfWeek >= 1 && schedule.dayOfWeek <= 6
                    }))
                  )
                }}
              >
                Morning (8-2, Mon-Sat)
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  setDoctorSchedules(prev =>
                    prev.map(schedule => ({
                      ...schedule,
                      startTime: "14:00",
                      endTime: "20:00",
                      isActive: schedule.dayOfWeek >= 1 && schedule.dayOfWeek <= 5
                    }))
                  )
                }}
              >
                Afternoon (2-8, Mon-Fri)
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button onClick={handleSave} disabled={isLoading} className="w-full">
                <Save className="mr-2 h-4 w-4" />
                {isLoading ? "Saving..." : "Save Schedule"}
              </Button>
              <Button variant="outline" className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Add Exception
              </Button>
              <Button variant="outline" className="w-full">
                <Calendar className="mr-2 h-4 w-4" />
                View Calendar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}