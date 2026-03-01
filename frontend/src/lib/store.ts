import { create } from 'zustand';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  setAuth: (user, token) => {
    set({ user, token });
    if (typeof window !== 'undefined') localStorage.setItem('token', token);
  },
  clearAuth: () => {
    set({ user: null, token: null });
    if (typeof window !== 'undefined') localStorage.removeItem('token');
  },
}));
