import { memo } from 'react'
import { cn } from '@/utils/cn'

interface SidebarItemProps {
  icon: React.ReactNode
  label: string
  active?: boolean
  collapsed?: boolean
  onClick?: () => void
  badge?: number
}

export const SidebarItem = memo(function SidebarItem({
  icon,
  label,
  active,
  collapsed,
  onClick,
  badge,
}: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={cn(
        'w-full flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-200',
        collapsed ? 'px-3 py-3 justify-center' : 'px-3 py-2.5',
        active
          ? 'bg-indigo-50 text-indigo-700 shadow-sm'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      )}
    >
      <span className="shrink-0">{icon}</span>
      {!collapsed && (
        <>
          <span className="flex-1 text-left truncate">{label}</span>
          {badge !== undefined && badge > 0 && (
            <span className="ml-auto bg-indigo-600 text-white text-xs font-bold rounded-full px-2 py-0.5 min-w-[20px] text-center">
              {badge}
            </span>
          )}
        </>
      )}
    </button>
  )
})
