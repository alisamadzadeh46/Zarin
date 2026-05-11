import axios from 'axios'
import { useAuthStore } from '@/store/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState()
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

let refreshing = null
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    const { refreshToken, setTokens, logout } = useAuthStore.getState()

    if (error.response?.status === 401 && !original._retry && refreshToken) {
      original._retry = true
      try {
        refreshing ??= axios.post(
          `${api.defaults.baseURL}/auth/refresh/`,
          { refresh: refreshToken }
        )
        const { data } = await refreshing
        refreshing = null
        setTokens(data.access, data.refresh ?? refreshToken)
        original.headers.Authorization = `Bearer ${data.access}`
        return api(original)
      } catch {
        refreshing = null
        logout()
      }
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  login:    (email, password) => api.post('/auth/login/', { email, password }),
  register: (payload)         => api.post('/users/register/', payload),
  refresh:  (refresh)         => api.post('/auth/refresh/', { refresh }),
  logout:   (refresh)         => api.post('/auth/logout/', { refresh }),
  me:       ()                => api.get('/users/me/'),
  updateMe: (payload)         => api.patch('/users/me/', payload),
  wallet:   ()                => api.get('/users/wallet/'),
}

export const goldAPI = {
  latest:  ()       => api.get('/gold/price/'),
  history: ()       => api.get('/gold/price/history/'),
  calc:    (params) => api.get('/gold/calculator/', { params }),
}

export const tradeAPI = {
  orders:     ()         => api.get('/transactions/orders/'),
  placeOrder: (side, mg) => api.post('/transactions/orders/', { side, milligrams: mg }),
  ledger:     ()         => api.get('/transactions/ledger/'),
}

export default api
