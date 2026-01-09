import { DashboardLayout } from '@/components/layouts/dashboard-layout'
import { DoctorGuard } from '@/components/auth/role-guard'
import { OnboardingGuard } from '@/components/onboarding/onboarding-guard'

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <OnboardingGuard>
      <DoctorGuard>
        <DashboardLayout>
          {children}
        </DashboardLayout>
      </DoctorGuard>
    </OnboardingGuard>
  )
}