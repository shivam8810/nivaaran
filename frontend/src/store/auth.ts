import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api, { authApi } from '../lib/api'

interface User {
  id: string
  name: string
  email: string
  role: 'CITIZEN' | 'OFFICER' | 'ADMIN'
  avatar?: string
  civicScore: number
  department?: { id: string; name: string }
}

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isLoading: boolean
  isHydrated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  setHydrated: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
      isHydrated: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const response = await authApi.login(email, password)
          const data = response.data
          if (typeof window !== 'undefined') {
            localStorage.setItem('token', data.token)
          }
          set({ user: data.user, accessToken: data.token, refreshToken: null, isLoading: false })
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      register: async (name, email, password, phone) => {
        set({ isLoading: true })
        try {
          const response = await authApi.register({ name, email, password, phone })
          const data = response.data
          if (typeof window !== 'undefined') {
            localStorage.setItem('token', data.token)
          }
          set({ user: data.user, accessToken: data.token, refreshToken: null, isLoading: false })
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      logout: async () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token')
        }
        set({ user: null, accessToken: null, refreshToken: null })
      },

      refreshUser: async () => {
        try {
          const response = await authApi.me()
          set({ user: response.data.user })
        } catch { }
      },

      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: 'civic-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated()
      },
    }
  )
)
