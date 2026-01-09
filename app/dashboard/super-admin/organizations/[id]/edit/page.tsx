export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { EditOrganizationForm } from '@/components/organizations/edit-organization-form'

interface EditOrganizationPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function EditOrganizationPage({
  params,
}: EditOrganizationPageProps) {
  const { id } = await params

  const organization = await prisma.organization.findUnique({
    where: { id: id },
    include: {
      subscription: {
        include: {
          plan: true,
        },
      },
    },
  })

  if (!organization) {
    notFound()
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Organización</h1>
        <p className="text-muted-foreground">
          Modifica la información de {organization.name}
        </p>
      </div>

      <EditOrganizationForm organization={organization} />
    </div>
  )
}