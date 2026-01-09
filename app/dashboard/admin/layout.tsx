import { DashboardLayout } from '@/components/layouts/dashboard-layout'
import { ClinicAdminGuard } from '@/components/auth/role-guard'
import { OnboardingGuard } from '@/components/onboarding/onboarding-guard'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <OnboardingGuard>
      <ClinicAdminGuard>
          {children}
      </ClinicAdminGuard>
    </OnboardingGuard>
  )
}