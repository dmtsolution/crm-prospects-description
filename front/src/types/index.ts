export type Role = 'admin' | 'manager' | 'agent'

export type LeadStatus = 'inbox' | 'followup' | 'qualified' | 'converted'

export interface User {
  id: number
  name: string
  email: string
  password?: string
  role: Role
  parentId: number | null
  created_at: string
}

export interface Lead {
  id: number
  name: string
  company: string
  email: string
  phone: string
  status: LeadStatus
  ownerId: number
  notes: string
  created_at: string
  owner?: User
}

export interface Interaction {
  id: number
  leadId: number
  content: string
  created_at: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface KPIs {
  totalLeads: number
  convertedLeads: number
  conversionRate: number
  hotLeads: number
  newThisMonth: number
}

export interface ChartDataPoint {
  name: string
  value: number
}

export interface StatusCount {
  status: LeadStatus
  count: number
  label: string
  color: string
}

export const STATUS_LABELS: Record<LeadStatus, string> = {
  inbox: 'Boîte de réception',
  followup: 'En suivi',
  qualified: 'Qualifié',
  converted: 'Converti',
}

export const STATUS_COLORS: Record<LeadStatus, string> = {
  inbox: '#6366f1',
  followup: '#f59e0b',
  qualified: '#3b82f6',
  converted: '#10b981',
}

export const STATUS_BADGE: Record<LeadStatus, string> = {
  inbox: 'bg-indigo-100 text-indigo-800',
  followup: 'bg-amber-100 text-amber-800',
  qualified: 'bg-blue-100 text-blue-800',
  converted: 'bg-emerald-100 text-emerald-800',
}
