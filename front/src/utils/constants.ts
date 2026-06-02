export const API_BASE_URL = '/api'

export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/',
  LEADS: '/leads',
  KANBAN: '/kanban',
  USERS: '/users',
} as const

export const LEAD_STATUSES = [
  { value: 'inbox', label: 'Boîte de réception', color: '#6366f1', bgColor: 'bg-indigo-100', textColor: 'text-indigo-800' },
  { value: 'followup', label: 'En suivi', color: '#f59e0b', bgColor: 'bg-amber-100', textColor: 'text-amber-800' },
  { value: 'qualified', label: 'Qualifié', color: '#3b82f6', bgColor: 'bg-blue-100', textColor: 'text-blue-800' },
  { value: 'converted', label: 'Converti', color: '#10b981', bgColor: 'bg-emerald-100', textColor: 'text-emerald-800' },
] as const

export const ROLES = [
  { value: 'admin', label: 'Administrateur', color: 'bg-purple-100 text-purple-800' },
  { value: 'manager', label: 'Manager', color: 'bg-blue-100 text-blue-800' },
  { value: 'agent', label: 'Agent', color: 'bg-gray-100 text-gray-800' },
] as const

export const PAGE_SIZES = [10, 25, 50]
export const DEFAULT_PAGE_SIZE = 10
