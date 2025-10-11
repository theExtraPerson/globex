import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { userManager, seedInitialData } from '../utils/dataManager';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
  avatar?: string;
  phone?: string;
  company?: string;
  createdAt: string;
  updatedAt: string;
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
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /** ✅ Load user session */
  const loadUserFromStorage = useCallback(() => {
    const storedUserId = localStorage.getItem('globex_current_user_id');
    if (storedUserId) {
      const storedUser = userManager.getById(storedUserId);
      if (storedUser) {
        setUser(storedUser);
        sessionStorage.setItem('currentUser', JSON.stringify(storedUser));
        sessionStorage.setItem('loginSuccess', 'true');
        return;
      }
    }
    setUser(null);
  }, []);

  /** ✅ Initialize on mount */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        seedInitialData();
        loadUserFromStorage();
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setIsLoading(false);
      }
    };
    initializeAuth();
  }, [loadUserFromStorage]);

  /** ✅ Auto refresh user when tab refocuses (nice UX) */
  useEffect(() => {
    const handleFocus = () => loadUserFromStorage();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadUserFromStorage]);

  /** ✅ Login logic */
  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (!email || !password) throw new Error('Email and password are required');

      let foundUser = userManager.getAll().find(u => u.email === email);
      if (!foundUser) {
        const newUser: User = {
          id: '',
          email,
          name: email === 'admin@globex.com' ? 'Admin User' : email.split('@')[0],
          role: email === 'admin@globex.com' ? 'admin' : 'customer',
          avatar: `https://api.dicebear.com/9.x/identicon/svg?seed=${email}`,
          phone: '',
          company: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        foundUser = userManager.create(newUser);
      }

      setUser(foundUser);
      localStorage.setItem('globex_current_user_id', foundUser.id);
      sessionStorage.setItem('currentUser', JSON.stringify(foundUser));
      sessionStorage.setItem('loginSuccess', 'true');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /** ✅ Register new user */
  const register = async (email: string, _password: string, name: string): Promise<void> => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1200));

      const existingUser = userManager.getAll().find(u => u.email === email);
      if (existingUser) throw new Error('User with this email already exists');

      const newUser: User = {
        id: '',
        email,
        name,
        role: 'customer',
        avatar: `https://api.dicebear.com/9.x/identicon/svg?seed=${name}`,
        phone: '',
        company: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const createdUser = userManager.create(newUser);
      setUser(createdUser);
      localStorage.setItem('globex_current_user_id', createdUser.id);
      sessionStorage.setItem('currentUser', JSON.stringify(createdUser));
      sessionStorage.setItem('newUser', 'true');
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /** ✅ Logout user */
  const logout = () => {
    setUser(null);
    localStorage.removeItem('globex_current_user_id');
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('loginSuccess');
    sessionStorage.removeItem('newUser');
  };

  /** ✅ Refresh current user data */
  const refreshUser = useCallback(() => {
    loadUserFromStorage();
  }, [loadUserFromStorage]);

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
