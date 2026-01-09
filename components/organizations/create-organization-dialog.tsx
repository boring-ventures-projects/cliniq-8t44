'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { toast } from 'sonner'
import { Plus, Loader2 } from 'lucide-react'

const createOrganizationSchema = (isSuperAdmin: boolean) => z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  slug: z.string().min(1, 'El slug es requerido').regex(/^[a-z0-9-]+$/, 'El slug solo puede contener letras minúsculas, números y guiones'),
  description: z.string().optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  adminEmail: isSuperAdmin
    ? z.string().min(1, 'Email del admin es requerido').email('Email inválido')
    : z.string().email('Email inválido').optional().or(z.literal('')),
  adminName: isSuperAdmin
    ? z.string().min(1, 'Nombre del admin es requerido')
    : z.string().optional(),
  adminPassword: isSuperAdmin
    ? z.string().min(6, 'La contraseña debe tener al menos 6 caracteres')
    : z.string().optional(),
})

type CreateOrganizationFormValues = {
  name: string
  slug: string
  description?: string
  email?: string
  phone?: string
  address?: string
  adminEmail?: string
  adminName?: string
  adminPassword?: string
}

export function CreateOrganizationDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useCurrentUser()

  const isSuperAdmin = user?.role === 'SUPER_ADMIN'

  const form = useForm<CreateOrganizationFormValues>({
    resolver: zodResolver(createOrganizationSchema(isSuperAdmin)),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      email: '',
      phone: '',
      address: '',
      adminEmail: '',
      adminName: '',
      adminPassword: '',
    },
  })

  async function onSubmit(values: CreateOrganizationFormValues) {
    setIsLoading(true)
    try {
      const response = await fetch('/api/organizations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error al crear la organización')
      }

      toast.success('Organización creada exitosamente')
      setOpen(false)
      form.reset()
      router.refresh()
    } catch (error) {
      console.error('Error creating organization:', error)
      toast.error(error instanceof Error ? error.message : 'Error al crear la organización')
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-generate slug from name
  const handleNameChange = (value: string) => {
    const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    form.setValue('slug', slug)
  }

  // Don't show dialog if user already has organization (unless super admin)
  if (!isSuperAdmin && user?.organizationId) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          {isSuperAdmin ? 'Nueva Organización' : 'Crear Mi Clínica'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {isSuperAdmin ? 'Crear Nueva Organización' : 'Crear Mi Clínica'}
          </DialogTitle>
          <DialogDescription>
            {isSuperAdmin
              ? 'Crea una nueva organización en el sistema'
              : 'Configura tu clínica y comienza a gestionar citas'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de la Clínica *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Mi Clínica Médica"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e)
                          handleNameChange(e.target.value)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Identificador único (Slug) *</FormLabel>
                    <FormControl>
                      <Input placeholder="mi-clinica-medica" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email de contacto</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="contacto@miclinica.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono</FormLabel>
                    <FormControl>
                      <Input placeholder="+591 123456789" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Input placeholder="Calle Principal #123, Ciudad" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe tu clínica y servicios..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Admin fields - only show for SUPER_ADMIN */}
            {isSuperAdmin && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="text-sm font-medium">Información del Administrador</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="adminName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre del Admin *</FormLabel>
                        <FormControl>
                          <Input placeholder="Dr. Juan Pérez" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="adminEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email del Admin *</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="admin@miclinica.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="adminPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contraseña temporal *</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Mínimo 6 caracteres" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <div className="flex justify-end gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creando...
                  </>
                ) : (
                  isSuperAdmin ? 'Crear Organización' : 'Crear Mi Clínica'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}