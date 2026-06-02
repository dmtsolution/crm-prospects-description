import type { Role } from '@/types'

export function hasRole(userRole: Role | undefined | null, allowed: Role[]): boolean {
  if (!userRole) return false
  return allowed.includes(userRole)
}
