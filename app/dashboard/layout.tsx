import { DashboardLayout as DashboardLayoutComponent } from '@/components/layouts/dashboard-layout'
import { OnboardingGuard } from '@/components/onboarding/onboarding-guard'
import { RoleGuard } from '@/components/auth/role-guard'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <OnboardingGuard>
      <RoleGuard>
        <DashboardLayoutComponent>
          {children}
        </DashboardLayoutComponent>
      </RoleGuard>
    </OnboardingGuard>
  )
}