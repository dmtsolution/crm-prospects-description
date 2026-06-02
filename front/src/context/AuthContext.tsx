import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { User, Role } from '@/types'
import { getProfile } from '@/services/api'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (token: string, user: User) => void
  logout: () => void
  hasRole: (roles: Role[]) => boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const loginFn = useCallback((token: string, u: User) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
  }, [])

  const logoutFn = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  const hasRole = useCallback(
    (roles: Role[]) => user !== null && roles.includes(user.role),
    [user]
  )

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      getProfile()
        .then((res) => setUser(res.data))
        .catch(() => logoutFn())
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [logoutFn])

  return (
    <AuthContext.Provider value={{ user, loading, login: loginFn, logout: logoutFn, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
