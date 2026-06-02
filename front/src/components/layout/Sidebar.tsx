import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserPlus,
  KanbanSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { SidebarItem } from './SidebarItem'
import { Avatar } from '@/components/common/Avatar'
import { useAuth } from '@/context/AuthContext'
import { ROUTES } from '@/utils/constants'
import { hasRole } from '@/utils/roles'

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()

  const navItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: ROUTES.DASHBOARD },
    { icon: <Users size={20} />, label: 'Prospects', path: ROUTES.LEADS },
    { icon: <KanbanSquare size={20} />, label: 'Kanban', path: ROUTES.KANBAN },
    ...(hasRole(user?.role, ['admin', 'manager'])
      ? [{ icon: <UserPlus size={20} />, label: 'Utilisateurs', path: ROUTES.USERS }]
      : []),
  ]

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 bg-white rounded-lg shadow-md border border-gray-200"
      >
        <Settings className="w-5 h-5 text-gray-600" />
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <nav
        className={cn(
          'fixed top-0 left-0 z-50 h-full bg-white border-r border-gray-200 flex flex-col transition-all duration-300',
          collapsed ? 'w-[68px]' : 'w-64',
          'hidden lg:flex',
          mobileOpen && '!flex w-64'
        )}
      >
        <div className={cn('flex items-center h-16 px-4 border-b border-gray-100', collapsed ? 'justify-center' : 'gap-3')}>
          <div className="p-1.5 bg-indigo-600 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-lg font-bold text-gray-900">WolizBot</h1>
              <p className="text-[10px] text-gray-500 -mt-0.5">CRM Dashboard</p>
            </div>
          )}
        </div>

        <div className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}>
              <SidebarItem
                icon={item.icon}
                label={item.label}
                active={location.pathname === item.path}
                collapsed={collapsed}
              />
            </Link>
          ))}
        </div>

        <div className="border-t border-gray-100 p-3 space-y-2">
          {!collapsed && user && (
            <div className="flex items-center gap-2 px-3 py-2">
              <Avatar name={user.name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors',
              collapsed && 'justify-center'
            )}
            title={collapsed ? 'Déconnexion' : undefined}
          >
            <LogOut size={20} />
            {!collapsed && <span>Déconnexion</span>}
          </button>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center py-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </nav>
    </>
  )
}
