'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { useDoctor, useUpdateDoctor } from '@/lib/hooks/api/use-doctors-api'
import { DoctorForm } from '@/components/doctors/doctor-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface EditDoctorPageProps {
  params: Promise<{
    id: string
  }>
}

export default function EditDoctorPage({ params }: EditDoctorPageProps) {
  const router = useRouter()
  const [resolvedParams, setResolvedParams] = React.useState<{ id: string } | null>(null)
  const { user: currentUser, loading: userLoading } = useCurrentUser()
  const { data: doctor, isLoading: doctorLoading, error } = useDoctor(
    resolvedParams?.id || '',
    !!currentUser && (currentUser.role === 'CLINIC_ADMIN' || currentUser.role === 'SUPER_ADMIN') && !!resolvedParams?.id
  )
  const updateDoctorMutation = useUpdateDoctor()

  React.useEffect(() => {
    params.then(setResolvedParams)
  }, [params])

  const handleUpdateDoctor = async (data: {
    name: string
    email?: string
    phone?: string
    specialization: string
    licenseNumber?: string
  }) => {
    if (!resolvedParams?.id) return

    try {
      await updateDoctorMutation.mutateAsync({
        id: resolvedParams.id,
        data,
      })
      router.push('/dashboard/admin/doctors')
    } catch (error) {
      console.error('Failed to update doctor:', error)
      // Error is already handled by the mutation with toast
    }
  }

  const handleCancel = () => {
    router.push('/dashboard/admin/doctors')
  }

  if (userLoading || doctorLoading || !resolvedParams) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    )
  }

  if (!currentUser || (currentUser.role !== 'CLINIC_ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
    router.push('/auth/login')
    return null
  }

  if (!currentUser.organizationId) {
    router.push('/setup')
    return null
  }

  if (error || !doctor) {
    return (
      <div className="flex-1 space-y-6 p-8 pt-6">
        <div className="flex items-center justify-center h-32">
          <p className="text-muted-foreground">Doctor not found</p>
        </div>
      </div>
    )
  }

  // Verify doctor belongs to user's organization
  if (doctor.organizationId !== currentUser.organizationId) {
    router.push('/dashboard/admin/doctors')
    return null
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/admin/doctors">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Doctors
            </Button>
          </Link>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Edit Doctor</h2>
            <p className="text-muted-foreground">Update doctor profile information</p>
          </div>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Doctor Information</CardTitle>
        </CardHeader>
        <CardContent>
          <DoctorForm
            doctor={{
              id: doctor.id,
              name: doctor.name,
              email: doctor.user?.email || null,
              phone: doctor.phone || undefined,
              specialization: doctor.specialization,
              licenseNumber: doctor.licenseNumber || undefined,
            }}
            onSave={handleUpdateDoctor}
            onCancel={handleCancel}
          />
        </CardContent>
      </Card>
    </div>
  )
}