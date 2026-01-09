export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreateOrganizationDialog } from '@/components/organizations/create-organization-dialog';
import { OrganizationTable } from '@/components/organizations/organization-table';

export default async function OrganizationsPage() {
  const organizations = await prisma.organization.findMany({
    include: {
      _count: {
        select: {
          users: true,
          doctors: true,
          patients: true,
          appointments: true,
        },
      },
      subscription: {
        include: {
          plan: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organizaciones</h1>
          <p className="text-muted-foreground">Gestiona todas las clínicas del sistema</p>
        </div>
        <CreateOrganizationDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Todas las Organizaciones</CardTitle>
        </CardHeader>
        <CardContent>
          <OrganizationTable organizations={organizations} />
        </CardContent>
      </Card>
    </div>
  );
}