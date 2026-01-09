"use client"

import { useCurrentUser } from "@/lib/hooks/use-current-user-query"
import { ClinicOnboarding } from "./clinic-onboarding"
import { DoctorRestricted } from "./doctor-restricted"
import { Loader2 } from "lucide-react"

interface OnboardingGuardProps {
  children: React.ReactNode
}

export function OnboardingGuard({ children }: OnboardingGuardProps) {
  const { user, loading, error } = useCurrentUser()

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    )
  }

  // Show error state
  if (error || !user) {
    console.log(error);
    return (
      
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive">Error al cargar usuario</p>
        </div>
      </div>
    )
  }

  // Check onboarding requirements based on role
  const needsOnboarding = !user.organizationId

  if (needsOnboarding) {
    switch (user.role) {
      case 'CLINIC_ADMIN':
        // CLINIC_ADMIN without organization should create clinic
        return <ClinicOnboarding userId={user.id} />

      case 'DOCTOR':
        // DOCTOR without organization should be restricted
        return <DoctorRestricted />

      case 'SUPER_ADMIN':
        // SUPER_ADMIN can proceed without organization
        break

      default:
        // Unknown role, restrict access
        return <DoctorRestricted />
    }
  }

  // User is properly set up, render children
  return <>{children}</>
}