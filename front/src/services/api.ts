import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login') window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const login = (email: string, password: string) => api.post('/auth/login', { email, password })
export const register = (data: { name: string; email: string; password: string; role: string; parentId?: number }) => api.post('/auth/register', data)
export const getProfile = () => api.get('/auth/me')

// Leads
export const getLeads = (params?: Record<string, string>) => api.get('/leads', { params })
export const getLead = (id: number) => api.get(`/leads/${id}`)
export const createLead = (data: Record<string, unknown>) => api.post('/leads', data)
export const updateLead = (id: number, data: Record<string, unknown>) => api.put(`/leads/${id}`, data)
export const deleteLead = (id: number) => api.delete(`/leads/${id}`)
export const deleteManyLeads = (ids: number[]) => api.post('/leads/bulk-delete', { ids })
export const updateManyLeadStatus = (ids: number[], status: string) => api.put('/leads/bulk-status', { ids, status })

// Dashboard
export const getDashboardStats = () => api.get('/dashboard/stats')

// Users
export const getUsers = () => api.get('/users')
export const createUser = (data: Record<string, unknown>) => api.post('/users', data)
export const updateUser = (id: number, data: Record<string, unknown>) => api.put(`/users/${id}`, data)
export const deleteUser = (id: number) => api.delete(`/users/${id}`)

// Interactions
export const getInteractions = (leadId: number) => api.get(`/interactions/${leadId}`)
export const createInteraction = (leadId: number, content: string) => api.post(`/interactions`, { leadId, content })

export default api
