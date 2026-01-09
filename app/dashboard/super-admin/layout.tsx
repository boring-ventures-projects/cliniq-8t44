import { DashboardLayout } from '@/components/layouts/dashboard-layout';
import { SuperAdminGuard } from '@/components/auth/role-guard';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SuperAdminGuard>
        {children}
    </SuperAdminGuard>
  );
}