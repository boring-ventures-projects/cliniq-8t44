// Mock data for development when DB is unavailable
export const mockStats = {
  organizationCount: 5,
  userCount: 23,
  doctorCount: 12,
  appointmentCount: 156,
  error: false
}

export const mockOrganizations = [
  {
    id: '1',
    name: 'Clínica San Rafael',
    email: 'admin@sanrafael.com',
    _count: { users: 8, doctors: 4, patients: 45 }
  },
  {
    id: '2',
    name: 'Centro Médico Norte',
    email: 'info@centronorte.com',
    _count: { users: 5, doctors: 3, patients: 32 }
  },
  {
    id: '3',
    name: 'Hospital General',
    email: 'contacto@general.com',
    _count: { users: 10, doctors: 5, patients: 78 }
  }
]

export const mockUser = {
  id: 'mock-user-id',
  email: 'benjaherediaruiz@gmail.com',
  name: 'Benjamin Heredia',
  role: 'SUPER_ADMIN',
  organizationId: null,
  organization: null
}