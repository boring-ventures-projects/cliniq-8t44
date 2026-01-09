import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Organization, Doctor, Patient } from '@/lib/types'

interface OrganizationState {
  currentOrganization: Organization | null
  organizations: Organization[]
  selectedDoctor: Doctor | null
  selectedPatient: Patient | null

  setCurrentOrganization: (org: Organization | null) => void
  setOrganizations: (orgs: Organization[]) => void
  addOrganization: (org: Organization) => void
  updateOrganization: (id: string, updates: Partial<Organization>) => void
  removeOrganization: (id: string) => void

  setSelectedDoctor: (doctor: Doctor | null) => void
  setSelectedPatient: (patient: Patient | null) => void

  clearState: () => void
}

export const useOrganizationStore = create<OrganizationState>()(
  devtools(
    (set) => ({
      currentOrganization: null,
      organizations: [],
      selectedDoctor: null,
      selectedPatient: null,

      setCurrentOrganization: (org) =>
        set({ currentOrganization: org }),

      setOrganizations: (orgs) =>
        set({ organizations: orgs }),

      addOrganization: (org) =>
        set((state) => ({
          organizations: [...state.organizations, org]
        })),

      updateOrganization: (id, updates) =>
        set((state) => ({
          organizations: state.organizations.map((org) =>
            org.id === id ? { ...org, ...updates } : org
          ),
          currentOrganization:
            state.currentOrganization?.id === id
              ? { ...state.currentOrganization, ...updates }
              : state.currentOrganization,
        })),

      removeOrganization: (id) =>
        set((state) => ({
          organizations: state.organizations.filter((org) => org.id !== id),
          currentOrganization:
            state.currentOrganization?.id === id ? null : state.currentOrganization,
        })),

      setSelectedDoctor: (doctor) =>
        set({ selectedDoctor: doctor }),

      setSelectedPatient: (patient) =>
        set({ selectedPatient: patient }),

      clearState: () =>
        set({
          currentOrganization: null,
          organizations: [],
          selectedDoctor: null,
          selectedPatient: null,
        }),
    }),
    { name: 'organization-store' }
  )
)