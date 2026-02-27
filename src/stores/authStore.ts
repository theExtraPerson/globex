import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id?: string;
  email?: string;
  name?: string;
  role?: 'customer' | 'admin' | 'dispatcher' | 'carrier' | 'support';
  avatar?: string;
  phone?: string;
  company?: string;
}

export interface AuthState {
  // State
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setAuthenticated: (auth: boolean) => void;
  logout: () => void;
  login: (user: User, token: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // State
      user: null,
      token: localStorage.getItem('auth_token') || null,
      isLoading: false,
      isAuthenticated: !!localStorage.getItem('auth_token'),

      // Actions
      setUser: (user) => set({ user }),
      
      setToken: (token) => {
        set({ token });
        if (token) {
          localStorage.setItem('auth_token', token);
        } else {
          localStorage.removeItem('auth_token');
        }
      },
      
      setLoading: (isLoading) => set({ isLoading }),
      
      setAuthenticated: (auth) => set({ isAuthenticated: auth }),
      
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        localStorage.removeItem('auth_token');
        localStorage.removeItem('current_user');
      },
      
      login: (user, token) => {
        set({ user, token, isAuthenticated: true });
        localStorage.setItem('auth_token', token);
        localStorage.setItem('current_user', JSON.stringify(user));
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
