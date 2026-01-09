import { UserRole } from '@prisma/client';

export type Permission =
  | 'organizations:create'
  | 'organizations:read'
  | 'organizations:update'
  | 'organizations:delete'
  | 'users:create'
  | 'users:read'
  | 'users:update'
  | 'users:delete'
  | 'doctors:create'
  | 'doctors:read'
  | 'doctors:update'
  | 'doctors:delete'
  | 'patients:create'
  | 'patients:read'
  | 'patients:update'
  | 'patients:delete'
  | 'appointments:create'
  | 'appointments:read'
  | 'appointments:update'
  | 'appointments:delete'
  | 'analytics:viewAll'
  | 'analytics:viewOrganization'
  | 'analytics:viewOwn'
  | 'chatbot:manage'
  | 'knowledge:manage';

const rolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.SUPER_ADMIN]: [
    'organizations:create',
    'organizations:read',
    'organizations:update',
    'organizations:delete',
    'users:create',
    'users:read',
    'users:update',
    'users:delete',
    'doctors:create',
    'doctors:read',
    'doctors:update',
    'doctors:delete',
    'patients:create',
    'patients:read',
    'patients:update',
    'patients:delete',
    'appointments:create',
    'appointments:read',
    'appointments:update',
    'appointments:delete',
    'analytics:viewAll',
    'chatbot:manage',
    'knowledge:manage',
  ],
  [UserRole.CLINIC_ADMIN]: [
    'organizations:read',
    'organizations:update',
    'users:create',
    'users:read',
    'users:update',
    'users:delete',
    'doctors:create',
    'doctors:read',
    'doctors:update',
    'doctors:delete',
    'patients:create',
    'patients:read',
    'patients:update',
    'patients:delete',
    'appointments:create',
    'appointments:read',
    'appointments:update',
    'appointments:delete',
    'analytics:viewOrganization',
    'chatbot:manage',
    'knowledge:manage',
  ],
  [UserRole.DOCTOR]: [
    'doctors:read',
    'doctors:update',
    'patients:read',
    'appointments:create',
    'appointments:read',
    'appointments:update',
    'analytics:viewOwn',
  ],
  [UserRole.STAFF]: [
    'patients:create',
    'patients:read',
    'patients:update',
    'appointments:create',
    'appointments:read',
    'appointments:update',
    'doctors:read',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return rolePermissions[role]?.includes(permission) ?? false;
}

export function getPermissions(role: UserRole): Permission[] {
  return rolePermissions[role] ?? [];
}

export function canAccessResource(
  userRole: UserRole,
  resourceType: 'organization' | 'user' | 'doctor' | 'patient' | 'appointment',
  action: 'create' | 'read' | 'update' | 'delete'
): boolean {
  const permission = `${resourceType}s:${action}` as Permission;
  return hasPermission(userRole, permission);
}