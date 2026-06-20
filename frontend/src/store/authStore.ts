import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authAPI } from '../api'

interface User {
  id: number
  email: string
  username: string
  full_name: string
  avatar_url?: string
  bio?: string
  location?: string
  current_role?: string
  years_experience: number
  skills: string[]
  target_career?: string
  is_admin: boolean
  streak_days: number
  total_points: number
  badges: any[]
  created_at: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => void
  updateUser: (data: any) => Promise<void>
  refreshUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const res = await authAPI.login({ email, password })
          const { access_token, user } = res.data
          localStorage.setItem('token', access_token)
          set({ token: access_token, user, isLoading: false })
        } catch (e) {
          set({ isLoading: false })
          throw e
        }
      },

      register: async (data) => {
        set({ isLoading: true })
        try {
          const res = await authAPI.register(data)
          const { access_token, user } = res.data
          localStorage.setItem('token', access_token)
          set({ token: access_token, user, isLoading: false })
        } catch (e) {
          set({ isLoading: false })
          throw e
        }
      },

      logout: () => {
        localStorage.removeItem('token')
        set({ user: null, token: null })
        window.location.href = '/login'
      },

      updateUser: async (data) => {
        const res = await authAPI.updateMe(data)
        set({ user: res.data })
      },

      refreshUser: async () => {
        try {
          const res = await authAPI.me()
          set({ user: res.data })
        } catch {
          get().logout()
        }
      },
    }),
    { name: 'careerpilot-auth', partialize: (state) => ({ user: state.user, token: state.token }) }
  )
)
