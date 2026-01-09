'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Plus, Edit2, Trash2, Search, User, Shield } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useCurrentUser } from '@/lib/hooks/use-current-user-query'
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '@/lib/hooks/queries/use-users'
import { useOrganizationsAPI } from '@/lib/hooks/queries/use-organizations-api'

interface User {
  id: string
  email: string
  name?: string
  role: 'SUPER_ADMIN' | 'CLINIC_ADMIN' | 'DOCTOR'
  organizationId?: string
  organizationName?: string
  createdAt: string
  updatedAt: string
}

interface Organization {
  id: string
  name: string
}

const roleLabels = {
  SUPER_ADMIN: 'Super Admin',
  CLINIC_ADMIN: 'Admin de Clínica',
  DOCTOR: 'Doctor'
}

const roleColors = {
  SUPER_ADMIN: 'text-purple-600 bg-purple-100',
  CLINIC_ADMIN: 'text-blue-600 bg-blue-100',
  DOCTOR: 'text-green-600 bg-green-100'
}

export default function UsersManagePage() {
  const { user: currentUser, isLoading: userLoading } = useCurrentUser()
  const { data: users = [], isLoading: usersLoading } = useUsers()
  const { data: organizations = [] } = useOrganizationsAPI()
  const createUserMutation = useCreateUser()
  const updateUserMutation = useUpdateUser()
  const deleteUserMutation = useDeleteUser()

  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    role: 'DOCTOR' as User['role'],
    organizationId: '',
    password: '',
  })


  const handleCreateUser = async () => {
    if (!formData.email || !formData.name || !formData.password) {
      toast.error('Email, nombre y contraseña son obligatorios')
      return
    }

    if (formData.role !== 'SUPER_ADMIN' && !formData.organizationId) {
      toast.error('Selecciona una organización para usuarios que no sean Super Admin')
      return
    }

    createUserMutation.mutate({
      ...formData,
      organizationId: formData.role === 'SUPER_ADMIN' ? undefined : formData.organizationId,
    }, {
      onSuccess: () => {
        setIsCreateModalOpen(false)
        resetForm()
      }
    })
  }

  const handleUpdateUser = async () => {
    if (!selectedUser) return

    if (!formData.email || !formData.name) {
      toast.error('Email y nombre son obligatorios')
      return
    }

    if (formData.role !== 'SUPER_ADMIN' && !formData.organizationId) {
      toast.error('Selecciona una organización para usuarios que no sean Super Admin')
      return
    }

    updateUserMutation.mutate({
      id: selectedUser.id,
      email: formData.email,
      name: formData.name,
      role: formData.role,
      organizationId: formData.role === 'SUPER_ADMIN' ? undefined : formData.organizationId,
    }, {
      onSuccess: () => {
        setIsEditModalOpen(false)
        resetForm()
      }
    })
  }

  const handleDeleteClick = (user: User) => {
    if (user.id === currentUser?.id) {
      toast.error('No puedes eliminarte a ti mismo')
      return
    }
    setUserToDelete(user)
    setIsDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (!userToDelete) return
    deleteUserMutation.mutate(userToDelete.id)
    setIsDeleteDialogOpen(false)
    setUserToDelete(null)
  }


  const resetForm = () => {
    setFormData({
      email: '',
      name: '',
      role: 'DOCTOR',
      organizationId: '',
      password: '',
    })
    setSelectedUser(null)
  }

  const openEditModal = (user: User) => {
    setSelectedUser(user)
    setFormData({
      email: user.email,
      name: user.name || '',
      role: user.role,
      organizationId: user.organizationId || '',
      password: '',
    })
    setIsEditModalOpen(true)
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (user.organizationName?.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesRole = roleFilter === 'all' || user.role === roleFilter

    return matchesSearch && matchesRole
  })

  if (userLoading || usersLoading) {
    return <div className="container mx-auto p-6">Cargando...</div>
  }

  if (!currentUser || currentUser.role !== 'SUPER_ADMIN') {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-8 text-red-500">
          Acceso denegado. Solo los Super Admins pueden acceder a esta página.
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
        <p className="text-gray-500 mt-2">Administra todos los usuarios del sistema</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4 flex-1">
              <CardTitle>Usuarios</CardTitle>
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar por email, nombre o organización..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrar por rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los roles</SelectItem>
                  <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                  <SelectItem value="CLINIC_ADMIN">Admin de Clínica</SelectItem>
                  <SelectItem value="DOCTOR">Doctor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Usuario
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Usuario</DialogTitle>
                  <DialogDescription>
                    Ingresa los datos del nuevo usuario
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="usuario@example.com"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nombre completo *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Juan Pérez"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">Contraseña *</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      placeholder="Contraseña temporal"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role">Rol *</Label>
                    <Select value={formData.role} onValueChange={(value: User['role']) => setFormData({...formData, role: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un rol" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                        <SelectItem value="CLINIC_ADMIN">Admin de Clínica</SelectItem>
                        <SelectItem value="DOCTOR">Doctor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.role !== 'SUPER_ADMIN' && (
                    <div className="grid gap-2">
                      <Label htmlFor="organization">Organización *</Label>
                      <Select value={formData.organizationId} onValueChange={(value) => setFormData({...formData, organizationId: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona una organización" />
                        </SelectTrigger>
                        <SelectContent>
                          {organizations.map((org) => (
                            <SelectItem key={org.id} value={org.id}>
                              {org.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => {
                    setIsCreateModalOpen(false)
                    resetForm()
                  }}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateUser}>
                    Crear Usuario
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {usersLoading ? (
            <div className="text-center py-8">Cargando...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchTerm || roleFilter !== 'all' ? 'No se encontraron usuarios' : 'No hay usuarios registrados'}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Organización</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fecha de registro</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400" />
                          <span className="font-medium">{user.name || 'Sin nombre'}</span>
                        </div>
                        <span className="text-sm text-gray-500">{user.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleColors[user.role]}`}>
                        {roleLabels[user.role]}
                      </span>
                    </TableCell>
                    <TableCell>
                      {user.organizationName || '-'}
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-100">
                        Activo
                      </span>
                    </TableCell>
                    <TableCell>
                      {format(new Date(user.createdAt), 'dd MMM yyyy', { locale: es })}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(user)}
                          disabled={user.id === currentUser.id}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteClick(user)}
                          className="text-red-600 hover:text-red-700"
                          disabled={user.id === currentUser.id}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Modal de Edición */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription>
              Modifica los datos del usuario
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-email">Email *</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Nombre completo *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-role">Rol *</Label>
              <Select value={formData.role} onValueChange={(value: User['role']) => setFormData({...formData, role: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                  <SelectItem value="CLINIC_ADMIN">Admin de Clínica</SelectItem>
                  <SelectItem value="DOCTOR">Doctor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.role !== 'SUPER_ADMIN' && (
              <div className="grid gap-2">
                <Label htmlFor="edit-organization">Organización *</Label>
                <Select value={formData.organizationId} onValueChange={(value) => setFormData({...formData, organizationId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una organización" />
                  </SelectTrigger>
                  <SelectContent>
                    {organizations.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        {org.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsEditModalOpen(false)
              resetForm()
            }}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateUser}>
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Esto eliminará permanentemente al usuario{' '}
              <span className="font-semibold">{userToDelete?.name || userToDelete?.email}</span> del sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}