# Pasos para probar la creación de usuario

## 1. Limpiar usuario de prueba anterior
```sql
DELETE FROM users WHERE email = 'test@example.com';
```

## 2. Iniciar sesión con usuario nuevo
- Email: test@example.com
- El sistema debería:
  1. Detectar que no existe en la DB
  2. Crear usuario con rol CLINIC_ADMIN
  3. Mostrar formulario de onboarding

## 3. Verificar logs esperados
```
CREANDO NUEVO USUARIO para: test@example.com
Nuevo usuario creado exitosamente: test@example.com con rol: CLINIC_ADMIN
```

## 4. Llenar formulario de onboarding
- Nombre de clínica
- Slug (se genera automático)
- Email, teléfono, dirección

## 5. Al enviar, verificar logs esperados
```
🏥 POST /api/organizations - User: { role: 'CLINIC_ADMIN', organizationId: null }
🔍 AuthService.getCurrentUser - Session user ID: xxx
✅ AuthService.getCurrentUser - User found: test@example.com role: CLINIC_ADMIN
🔐 AuthService.requireRole - User role: CLINIC_ADMIN Allowed roles: [ 'SUPER_ADMIN', 'CLINIC_ADMIN' ]
✅ AuthService.requireRole - Permission granted
```

## 6. Si falla, verificar:
- ¿Se creó el usuario en la DB?
- ¿El rol es CLINIC_ADMIN (enum) o string?
- ¿El ID de Supabase Auth coincide con el ID en la DB?