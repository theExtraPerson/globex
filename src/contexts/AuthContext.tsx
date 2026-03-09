import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient from '../services/apiClient';
import { useAuthStore } from '../stores/authStore';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'DISPATCHER' | 'CARRIER' | 'SUPPORT' | 'CUSTOMER' | 'admin' | 'customer';
  avatar?: string;
  phone?: string;
  company?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthResponse {
  access_token: string;
  refresh_token?: string;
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
    token,
    login: storeLogin,
    logout: storeLogout,
    setUser,
    setLoading: setStoreLoading,
  } = useAuthStore();

  const fetchCurrentUser = useCallback(async () => {
    const { data } = await apiClient.get<User>('/auth/me');
    setUserState(data);
    setUser(data);
    return data;
  }, [setUser]);

  useEffect(() => {
    const initializeAuth = async () => {
      setStoreLoading(true);
      try {
        if (token) {
          await fetchCurrentUser();
        } else {
          setUserState(null);
          setUser(null);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setUserState(null);
        storeLogout();
      } finally {
        setStoreLoading(false);
        setIsLoading(false);
      }
    };
    initializeAuth();
  }, [fetchCurrentUser, setStoreLoading, setUser, storeLogout, token]);

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    setStoreLoading(true);
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password });
      storeLogin(data.user, data.access_token, data.refresh_token || null);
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
      storeLogin(data.user, data.access_token, data.refresh_token || null);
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
    if (!token) {
      setUserState(null);
      return;
    }

    fetchCurrentUser().catch((error) => {
      console.error('Refresh user failed:', error);
      setUserState(null);
      storeLogout();
    });
  }, [fetchCurrentUser, storeLogout, token]);

  const value: AuthContextType = {
    user,
    login,
    logout,
    register,
    isLoading,
    isAuthenticated: !!user && !!token,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
