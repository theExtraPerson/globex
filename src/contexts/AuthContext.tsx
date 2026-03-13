import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient from '../services/apiClient';
import { useAuthStore } from '../stores/authStore';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'DISPATCHER' | 'CARRIER' | 'SUPPORT' | 'CUSTOMER';
  avatar?: string;
  phone?: string;
  company?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthResponse {
  user: User;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<void>;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const {
    login: storeLogin,
    logout: storeLogout,
    setUser,
    setLoading: setStoreLoading,
  } = useAuthStore();

  const safeParseUser = (raw: string): User | null => {
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  };

  const fetchCurrentUser = useCallback(async () => {
    const { data } = await apiClient.get<User>('/auth/me');
    setUserState(data);
    setUser(data);
    return data;
  }, [setUser]);

  useEffect(() => {
    // Do not block the UI on first paint; restore any cached user and defer network auth.
    setStoreLoading(true);
    const cachedUser =
      sessionStorage.getItem('currentUser') ||
      localStorage.getItem('current_user');
    if (cachedUser) {
      const parsed = safeParseUser(cachedUser);
      if (parsed) {
        setUserState(parsed);
        setUser(parsed);
      }
    }
    setStoreLoading(false);
    setIsLoading(false);
  }, [setUser, setStoreLoading]);

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    setStoreLoading(true);
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password });
      storeLogin(data.user);
      setUserState(data.user);
      sessionStorage.setItem('currentUser', JSON.stringify(data.user));
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setStoreLoading(false);
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string): Promise<void> => {
    setIsLoading(true);
    setStoreLoading(true);
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/register', {
        email,
        password,
        name,
      });
      storeLogin(data.user);
      setUserState(data.user);
      sessionStorage.setItem('currentUser', JSON.stringify(data.user));
      sessionStorage.setItem('newUser', 'true');
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setStoreLoading(false);
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUserState(null);
    storeLogout();
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('loginSuccess');
    sessionStorage.removeItem('newUser');
  };

  const refreshUser = useCallback(() => {
    fetchCurrentUser().catch((error) => {
      console.error('Refresh user failed:', error);
      setUserState(null);
      storeLogout();
    });
  }, [fetchCurrentUser, storeLogout]);

  const value: AuthContextType = {
    user,
    login,
    logout,
    register,
    isLoading,
    isAuthenticated: !!user,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
