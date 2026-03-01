import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Token injected before each request
let _getToken = null

export function setTokenProvider(fn) {
  _getToken = fn
}

api.interceptors.request.use(async (config) => {
  if (_getToken) {
    const token = await _getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Auth
export const syncUser = () => api.post('/api/auth/sync')

// Users
export const getMe = () => api.get('/api/users/me')
export const listUsers = () => api.get('/api/users')
export const updateUserRole = (id, role) => api.patch(`/api/users/${id}/role`, { role })
export const updateUserStatus = (id, is_active) => api.patch(`/api/users/${id}/status`, { is_active })

// Shipments
export const createShipment = (data) => api.post('/api/shipments', data)
export const listShipments = (status) => api.get('/api/shipments', { params: status ? { status } : {} })
export const listMyShipments = () => api.get('/api/shipments/my')
export const getShipment = (id) => api.get(`/api/shipments/${id}`)
export const processShipment = (id, data) => api.patch(`/api/shipments/${id}/process`, data)
export const updateShipmentStatus = (id, status) => api.patch(`/api/shipments/${id}/status`, { status })
export const cancelShipment = (id, reason) => api.patch(`/api/shipments/${id}/cancel`, { cancel_reason: reason })

// Dashboard
export const getDashboardStats = () => api.get('/api/dashboard/stats')

// AI Chat
export const chatWithAI = (message) => api.post('/api/ai/chat', { message })

export default api
