import React, { createContext, useContext, useEffect } from 'react';
import { useAuthStore, User, LoginCredentials, RegisterCredentials, AuthError } from '../stores/authStore';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name: string, phone?: string, company?: string) => Promise<void>;
  isLoading: boolean;
  isAuthenticated: boolean;
  isInitialized: boolean;
  error: AuthError | null;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = useAuthStore();

  // Initialize auth state on mount
  useEffect(() => {
    if (!store.isInitialized) {
      store.initialize();
    }
  }, [store.isInitialized]);

  // Wrapper methods for backward compatibility
  const login = async (email: string, password: string): Promise<void> => {
    await store.login({ email, password });
  };

  const register = async (
    email: string, 
    password: string, 
    name: string, 
    phone?: string, 
    company?: string
  ): Promise<void> => {
    await store.register({ email, password, name, phone, company });
  };

  const logout = async (): Promise<void> => {
    await store.logout();
  };

  const value: AuthContextType = {
    user: store.user,
    login,
    logout,
    register,
    isLoading: store.isLoading,
    isAuthenticated: store.isAuthenticated,
    isInitialized: store.isInitialized,
    error: store.error,
    refreshUser: store.refreshUser,
    clearError: store.clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
