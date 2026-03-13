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
  isLoading: boolean;
  isAuthenticated: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setAuthenticated: (auth: boolean) => void;
  logout: () => void;
  login: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // State
      user: null,
      isLoading: false,
      isAuthenticated: false,

      // Actions
      setUser: (user) => set({ user }),
      
      setLoading: (isLoading) => set({ isLoading }),
      
      setAuthenticated: (auth) => set({ isAuthenticated: auth }),
      
      logout: () => {
        set({ user: null, isAuthenticated: false });
        localStorage.removeItem('current_user');
      },
      
      login: (user) => {
        set({ user, isAuthenticated: true });
        localStorage.setItem('current_user', JSON.stringify(user));
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
