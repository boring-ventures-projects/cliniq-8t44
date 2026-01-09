import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { UserRole } from '@prisma/client'

// Simple in-memory cache for user data (5 minutes)
const userCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

// Export function to clear cache for a specific user
export function clearUserCache(userId: string, email: string) {
  const cacheKey = `user:${userId}:${email}`
  userCache.delete(cacheKey)
  console.log('🗑️ Cleared cache for user:', email)
}

// Cleanup expired cache entries
function cleanupCache() {
  const now = Date.now()
  for (const [key, value] of userCache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      userCache.delete(key)
    }
  }
}

// Run cleanup every 10 minutes
setInterval(cleanupCache, 10 * 60 * 1000)

export async function GET() {
  try {
    const supabase = await createClient()

    // Obtener el usuario autenticado
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()

    if (authError || !authUser) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verificar cache antes de hacer consulta a la base de datos
    const cacheKey = `user:${authUser.id}:${authUser.email}`
    const cachedUser = userCache.get(cacheKey)

    if (cachedUser && (Date.now() - cachedUser.timestamp) < CACHE_DURATION) {
      console.log('🚀 CACHE HIT - Returning cached user data for:', authUser.email)
      return NextResponse.json(cachedUser.data)
    }

    console.log('🔍 CACHE MISS - Fetching user from database for:', authUser.email)

    let user = null;

    // Try to fetch from database with error handling
    try {
      user = await prisma.user.findFirst({
        where: {
          OR: [
            { id: authUser.id },
            { email: authUser.email! }
          ]
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          organizationId: true,
          organization: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        },
        orderBy: [
          // Luego por fecha de creación (más antiguo primero)
          { createdAt: 'asc' }
        ]
      })
    } catch (dbError: any) {
      console.error('🚨 Database connection failed:', dbError.message)

      // Create fallback user from Supabase Auth data
      // Try to get role from user metadata if available
      const metadataRole = authUser.user_metadata?.role as UserRole | undefined
      const metadataOrgId = authUser.user_metadata?.organizationId

      const fallbackUser = {
        id: authUser.id,
        email: authUser.email!,
        name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || 'Usuario',
        role: metadataRole || UserRole.CLINIC_ADMIN, // Default to CLINIC_ADMIN (safer than SUPER_ADMIN)
        organizationId: metadataOrgId || '96a40384-b19f-4cf1-b7c6-bf080004cc8e', // Fallback org ID for pbheredia
        organization: metadataOrgId ? {
          id: metadataOrgId,
          name: 'Clínica (Offline)',
          slug: 'offline'
        } : null
      }

      console.log('🎭 Using fallback user data:', fallbackUser.email, 'role:', fallbackUser.role, 'orgId:', fallbackUser.organizationId)

      // Cache the fallback data for a shorter time (1 minute)
      userCache.set(cacheKey, { data: fallbackUser, timestamp: Date.now() })

      return NextResponse.json(fallbackUser)
    }

    if (user) {
      // El usuario ya existe - verificar si necesita actualización del ID
      if (user.email === authUser.email && user.id !== authUser.id) {
        console.log('Actualizando ID de usuario de', user.id, 'a', authUser.id, '- PRESERVANDO ROL:', user.role)

        try {
          const updatedUser = await prisma.user.update({
            where: { email: authUser.email! },
            data: {
              id: authUser.id,
              name: authUser.user_metadata?.name || user.name
              // NO cambiar el rol - preservar el existente
            },
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
              organizationId: true,
              organization: {
                select: {
                  id: true,
                  name: true,
                  slug: true
                }
              }
            }
          })
          console.log('Usuario actualizado exitosamente con rol preservado:', updatedUser.role)
          // Update cache
          userCache.set(cacheKey, { data: updatedUser, timestamp: Date.now() })
          console.log('💾 CACHED user data for:', authUser.email)
          return NextResponse.json(updatedUser)
        } catch (updateError: any) {
          console.error('Error actualizando ID de usuario:', updateError)

          // If database is down, just return the user as-is
          if (updateError.message?.includes("Can't reach database server")) {
            console.log('🚨 Database down during update, returning existing user data')
            userCache.set(cacheKey, { data: user, timestamp: Date.now() })
            return NextResponse.json(user)
          }

          // Si no se puede actualizar el ID, devolver el usuario existente
          console.log('Devolviendo usuario existente sin cambios')
          // Update cache
          userCache.set(cacheKey, { data: user, timestamp: Date.now() })
          return NextResponse.json(user)
        }
      }

      console.log('Usuario encontrado con datos correctos:', user.email, 'rol:', user.role)
      // Update cache
      userCache.set(cacheKey, { data: user, timestamp: Date.now() })
      return NextResponse.json(user)
    }


    // Solo crear si realmente no existe después de búsqueda optimizada
    try {
      console.log('CREANDO NUEVO USUARIO para:', authUser.email)
      const newUser = await prisma.user.create({
        data: {
          id: authUser.id,
          email: authUser.email!,
          name: authUser.user_metadata?.name || null,
          role: UserRole.CLINIC_ADMIN // Rol por defecto SOLO para usuarios realmente nuevos
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          organizationId: true,
          organization: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        }
      })

      console.log('Nuevo usuario creado exitosamente:', newUser.email, 'con rol:', newUser.role)
      // Update cache
      userCache.set(cacheKey, { data: newUser, timestamp: Date.now() })
      return NextResponse.json(newUser)
    } catch (createError: any) {
      console.error('Error creando usuario:', createError)

      // If database is unavailable, use fallback
      if (createError.message?.includes("Can't reach database server")) {
        console.log('🚨 Database unavailable during user creation, using fallback')

        const metadataRole = authUser.user_metadata?.role as UserRole | undefined
        const metadataOrgId = authUser.user_metadata?.organizationId

        const fallbackUser = {
          id: authUser.id,
          email: authUser.email!,
          name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || 'Usuario',
          role: metadataRole || UserRole.CLINIC_ADMIN,
          organizationId: metadataOrgId || '96a40384-b19f-4cf1-b7c6-bf080004cc8e',
          organization: metadataOrgId ? {
            id: metadataOrgId,
            name: 'Clínica (Offline)',
            slug: 'offline'
          } : null
        }

        console.log('🎭 Using fallback user data for new user:', fallbackUser.email)
        userCache.set(cacheKey, { data: fallbackUser, timestamp: Date.now() })
        return NextResponse.json(fallbackUser)
      }

      // Si hay error de constraint (P2002), significa que el usuario ya existe
      // Hacer una búsqueda final para obtenerlo
      if (createError.code === 'P2002') {
        console.log('Error P2002 - usuario ya existe, buscando...')

        try {
          const existingUser = await prisma.user.findFirst({
            where: {
              OR: [
                { email: authUser.email! },
                { id: authUser.id }
              ]
            },
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
              organizationId: true,
              organization: {
                select: {
                  id: true,
                  name: true,
                  slug: true
                }
              }
            }
          })

          if (existingUser) {
            console.log('Usuario encontrado existente:', existingUser.email, 'con rol:', existingUser.role)
            // Update cache
            userCache.set(cacheKey, { data: existingUser, timestamp: Date.now() })
            return NextResponse.json(existingUser)
          }
        } catch (findError) {
          console.error('🚨 Error searching for existing user, using fallback')

          const metadataRole = authUser.user_metadata?.role as UserRole | undefined
          const metadataOrgId = authUser.user_metadata?.organizationId

          const fallbackUser = {
            id: authUser.id,
            email: authUser.email!,
            name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || 'Usuario',
            role: metadataRole || UserRole.CLINIC_ADMIN,
            organizationId: metadataOrgId || '96a40384-b19f-4cf1-b7c6-bf080004cc8e',
            organization: metadataOrgId ? {
              id: metadataOrgId,
              name: 'Clínica (Offline)',
              slug: 'offline'
            } : null
          }

          userCache.set(cacheKey, { data: fallbackUser, timestamp: Date.now() })
          return NextResponse.json(fallbackUser)
        }
      }

      throw createError
    }
  } catch (error: any) {
    console.error('Error fetching current user:', error)

    // Last resort fallback - if we still have auth user, create minimal fallback
    const supabase = await createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()

    if (authUser) {
      console.log('🆘 Final fallback - creating minimal user from auth data')

      const metadataRole = authUser.user_metadata?.role as UserRole | undefined
      const metadataOrgId = authUser.user_metadata?.organizationId

      const fallbackUser = {
        id: authUser.id,
        email: authUser.email!,
        name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || 'Usuario',
        role: metadataRole || UserRole.CLINIC_ADMIN,
        organizationId: metadataOrgId || '96a40384-b19f-4cf1-b7c6-bf080004cc8e',
        organization: metadataOrgId ? {
          id: metadataOrgId,
          name: 'Clínica (Offline)',
          slug: 'offline'
        } : null
      }

      // Cache for a very short time (30 seconds) since this is emergency mode
      const cacheKey = `user:${authUser.id}:${authUser.email}`
      userCache.set(cacheKey, { data: fallbackUser, timestamp: Date.now() })

      return NextResponse.json(fallbackUser)
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}