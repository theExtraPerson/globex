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
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setRefreshToken: (refreshToken: string | null) => void;
  setLoading: (loading: boolean) => void;
  setAuthenticated: (auth: boolean) => void;
  logout: () => void;
  login: (user: User, token: string, refreshToken?: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // State
      user: null,
      token: localStorage.getItem('auth_token') || null,
      refreshToken: localStorage.getItem('auth_refresh_token') || null,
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

      setRefreshToken: (refreshToken) => {
        set({ refreshToken });
        if (refreshToken) {
          localStorage.setItem('auth_refresh_token', refreshToken);
        } else {
          localStorage.removeItem('auth_refresh_token');
        }
      },
      
      setLoading: (isLoading) => set({ isLoading }),
      
      setAuthenticated: (auth) => set({ isAuthenticated: auth }),
      
      logout: () => {
        set({ user: null, token: null, refreshToken: null, isAuthenticated: false });
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_refresh_token');
        localStorage.removeItem('current_user');
      },
      
      login: (user, token, refreshToken = null) => {
        set({ user, token, refreshToken, isAuthenticated: true });
        localStorage.setItem('auth_token', token);
        if (refreshToken) {
          localStorage.setItem('auth_refresh_token', refreshToken);
        }
        localStorage.setItem('current_user', JSON.stringify(user));
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
