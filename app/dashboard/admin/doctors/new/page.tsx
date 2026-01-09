'use client'

import { useRouter } from 'next/navigation'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { useCreateDoctor } from '@/lib/hooks/api/use-doctors-api'
import { DoctorForm } from '@/components/doctors/doctor-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NewDoctorPage() {
  const router = useRouter()
  const { user: currentUser, loading: userLoading } = useCurrentUser()
  const createDoctorMutation = useCreateDoctor()

  const handleCreateDoctor = async (data: {
    name: string
    email?: string
    phone?: string
    specialization: string
    licenseNumber?: string
  }) => {
    try {
      await createDoctorMutation.mutateAsync({
        ...data,
        organizationId: currentUser?.organizationId || '',
      })
      router.push('/dashboard/admin/doctors')
    } catch (error) {
      console.error('Failed to create doctor:', error)
      // Error is already handled by the mutation with toast
    }
  }

  const handleCancel = () => {
    router.push('/dashboard/admin/doctors')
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
    router.push('/auth/login')
    return null
  }

  if (!currentUser.organizationId) {
    router.push('/setup')
    return null
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/admin/doctors">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a Doctores
            </Button>
          </Link>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Agregar Nuevo Doctor</h2>
            <p className="text-muted-foreground">Crea un nuevo perfil de doctor para tu clínica</p>
          </div>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Información del Doctor</CardTitle>
        </CardHeader>
        <CardContent>
          <DoctorForm
            onSave={handleCreateDoctor}
            onCancel={handleCancel}
          />
        </CardContent>
      </Card>
    </div>
  )
}