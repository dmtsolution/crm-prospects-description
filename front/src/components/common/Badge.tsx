import { cn } from '@/utils/cn'
import type { LeadStatus, Role } from '@/types'

const statusClasses: Record<LeadStatus, string> = {
  inbox: 'bg-indigo-100 text-indigo-800',
  followup: 'bg-amber-100 text-amber-800',
  qualified: 'bg-blue-100 text-blue-800',
  converted: 'bg-emerald-100 text-emerald-800',
}

const statusLabels: Record<LeadStatus, string> = {
  inbox: 'Boîte de réception',
  followup: 'En suivi',
  qualified: 'Qualifié',
  converted: 'Converti',
}

const roleClasses: Record<Role, string> = {
  admin: 'bg-purple-100 text-purple-800',
  manager: 'bg-blue-100 text-blue-800',
  agent: 'bg-gray-100 text-gray-800',
}

const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  manager: 'Manager',
  agent: 'Agent',
}

interface StatusBadgeProps {
  status: LeadStatus
  className?: string
}

interface RoleBadgeProps {
  role: Role
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', statusClasses[status], className)}>
      {statusLabels[status]}
    </span>
  )
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', roleClasses[role], className)}>
      {roleLabels[role]}
    </span>
  )
}
