import { create } from 'zustand'
import { api } from '@/lib/api'

interface User {
  id: number
  role: string
  name: string
  avatar?: string
  phone?: string
  email?: string
  gender?: string
  age?: number
  expertise?: string
  experience_years?: number
  rating?: number
  review_count?: number
  price_per_hour?: number
  bio?: string
  introduction?: string
  coach_status?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (account: string, password: string) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => void
  fetchUser: () => Promise<void>
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,

  login: async (account: string, password: string) => {
    set({ isLoading: true })
    try {
      const data = await api.auth.login({ account, password })
      localStorage.setItem('token', data.token)
      set({ user: data.user, token: data.token, isLoading: false })
    } catch (err) {
      set({ isLoading: false })
      throw err
    }
  },

  register: async (data: any) => {
    set({ isLoading: true })
    try {
      const result = await api.auth.register(data)
      localStorage.setItem('token', result.token)
      set({ user: result.user, token: result.token, isLoading: false })
    } catch (err) {
      set({ isLoading: false })
      throw err
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null })
  },

  fetchUser: async () => {
    set({ isLoading: true })
    try {
      const user = await api.auth.getMe()
      set({ user, isLoading: false })
    } catch {
      localStorage.removeItem('token')
      set({ user: null, token: null, isLoading: false })
    }
  },

  setUser: (user: User) => set({ user }),
}))
