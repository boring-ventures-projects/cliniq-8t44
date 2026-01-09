'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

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

interface UsersResponse {
  success: boolean
  data: User[]
  error?: string
}

interface CreateUserData {
  email: string
  name: string
  password: string
  role: User['role']
  organizationId?: string
}

interface UpdateUserData {
  email?: string
  name?: string
  role?: User['role']
  organizationId?: string
}

const fetchUsers = async (): Promise<User[]> => {
  const response = await fetch('/api/users', {
    credentials: 'include'
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data: UsersResponse = await response.json()

  if (data.success) {
    return data.data || []
  }

  throw new Error(data.error || 'Failed to fetch users')
}

const createUser = async (userData: CreateUserData): Promise<User> => {
  const response = await fetch('/api/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(userData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  const data = await response.json()

  if (data.success) {
    return data.data
  }

  throw new Error(data.error || 'Failed to create user')
}

const updateUser = async ({ id, ...userData }: UpdateUserData & { id: string }): Promise<User> => {
  const response = await fetch(`/api/users/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(userData),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  const data = await response.json()

  if (data.success) {
    return data.data
  }

  throw new Error(data.error || 'Failed to update user')
}

const deleteUser = async (id: string): Promise<void> => {
  const response = await fetch(`/api/users/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || `HTTP ${response.status}`)
  }

  const data = await response.json()

  if (!data.success) {
    throw new Error(data.error || 'Failed to delete user')
  }
}

// Hook para obtener todos los usuarios
export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Hook para crear usuario
export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createUser,
    onSuccess: (newUser) => {
      // Actualizar la lista de usuarios
      queryClient.setQueryData(['users'], (oldUsers: User[] = []) => [
        ...oldUsers,
        newUser
      ])

      toast.success('Usuario creado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al crear el usuario')
    },
  })
}

// Hook para actualizar usuario
export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateUser,
    onSuccess: (updatedUser) => {
      // Actualizar la lista de usuarios
      queryClient.setQueryData(['users'], (oldUsers: User[] = []) =>
        oldUsers.map(user => user.id === updatedUser.id ? updatedUser : user)
      )

      toast.success('Usuario actualizado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al actualizar el usuario')
    },
  })
}

// Hook para eliminar usuario
export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: (_, deletedUserId) => {
      // Remover usuario de la lista
      queryClient.setQueryData(['users'], (oldUsers: User[] = []) =>
        oldUsers.filter(user => user.id !== deletedUserId)
      )

      toast.success('Usuario eliminado exitosamente')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Error al eliminar el usuario')
    },
  })
}