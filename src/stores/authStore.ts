import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '../services/apiClient';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'CUSTOMER' | 'ADMIN' | 'DISPATCHER' | 'CARRIER' | 'SUPPORT';
  avatar?: string;
  phone?: string;
  company?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
  phone?: string;
  company?: string;
}

export interface AuthError {
  message: string;
  code?: string;
  field?: string;
}

export interface AuthState {
  // State
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: AuthError | null;
  isInitialized: boolean;

  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,
      isInitialized: false,

      // Initialize auth state from storage and validate
      initialize: async () => {
        set({ isLoading: true });
        try {
          const { data } = await apiClient.get<User>('/auth/me');
          set({ 
            user: data, 
            isAuthenticated: true, 
            isInitialized: true,
            error: null 
          });
        } catch (error: any) {
          // Token invalid, expired, or server error - clear state but don't block UI
          // Allow guest access for quotes
          set({ 
            user: null, 
            isAuthenticated: false, 
            isInitialized: true,
            error: null 
          });
        } finally {
          set({ isLoading: false });
        }
      },

      // Login action
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await apiClient.post<{ user: User }>('/auth/login', credentials);
          set({ 
            user: data.user, 
            isAuthenticated: true,
            error: null 
          });
        } catch (error: any) {
          const authError: AuthError = {
            message: error.response?.data?.message || 'Login failed. Please try again.',
            code: error.response?.status?.toString(),
          };
          set({ 
            user: null, 
            isAuthenticated: false, 
            error: authError 
          });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      // Register action
      register: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await apiClient.post<{ user: User }>('/auth/register', credentials);
          set({ 
            user: data.user, 
            isAuthenticated: true,
            error: null 
          });
        } catch (error: any) {
          const authError: AuthError = {
            message: error.response?.data?.message || 'Registration failed. Please try again.',
            code: error.response?.status?.toString(),
            field: error.response?.data?.field,
          };
          set({ 
            user: null, 
            isAuthenticated: false, 
            error: authError 
          });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      // Logout action
      logout: async () => {
        // Always clear local state first - don't block on API call
        set({ 
          user: null, 
          isAuthenticated: false, 
          isLoading: false,
          error: null 
        });
        try {
          // Best-effort: notify backend to clear cookies
          // Only attempt if we had a session (avoids noise when already logged out)
          await apiClient.post('/auth/logout');
        } catch {
          // Silently ignore — local state already cleared above
        }
      },

      // Refresh user data
      refreshUser: async () => {
        try {
          const { data } = await apiClient.get<User>('/auth/me');
          set({ user: data, isAuthenticated: true });
        } catch (error: any) {
          // If refresh fails, user is no longer authenticated
          if (error.response?.status === 401) {
            set({ user: null, isAuthenticated: false });
          }
          throw error;
        }
      },

      // Clear error state
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        // Only persist minimal state - let initialize() fetch fresh data
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
