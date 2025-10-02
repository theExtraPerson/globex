import React, { createContext, useContext, useState, useEffect } from 'react';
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
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize data and check for stored auth on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Seed initial data if needed
        seedInitialData();
        
        // Check for stored user session
        const storedUserId = localStorage.getItem('globex_current_user_id');
        if (storedUserId) {
          const storedUser = userManager.getById(storedUserId);
          if (storedUser) {
            setUser(storedUser);
            
            // Store session info
            sessionStorage.setItem('currentUser', JSON.stringify(storedUser));
            sessionStorage.setItem('loginSuccess', 'true');
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Basic validation
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      
      // Check if user exists in our data manager
      const existingUsers = userManager.getAll();
      let foundUser = existingUsers.find(u => u.email === email);
      
      // If user doesn't exist, create a new one (for demo purposes)
      if (!foundUser) {
        const newUser: User = {
          id: '',
          email: email,
          name: email === 'admin@globex.com' ? 'Admin User' : email.split('@')[0],
          role: email === 'admin@globex.com' ? 'admin' : 'customer',
          avatar: `https://img.heroui.chat/image/avatar?w=100&h=100&u=${Date.now()}`,
          phone: '',
          company: '',
          createdAt: '',
          updatedAt: ''
        };
        
        foundUser = userManager.create(newUser);
      }
      
      if (foundUser) {
        setUser(foundUser);
        
        // Store user session data
        localStorage.setItem('globex_current_user_id', foundUser.id);
        sessionStorage.setItem('currentUser', JSON.stringify(foundUser));
        sessionStorage.setItem('loginSuccess', 'true');
        localStorage.setItem('lastLoginDate', new Date().toISOString());
        localStorage.setItem('preferredLoginMethod', 'email');
        
        // Store login attempt info
        sessionStorage.setItem('lastLoginAttempt', JSON.stringify({
          email,
          timestamp: new Date().toISOString(),
          method: 'email'
        }));
      } else {
        throw new Error('Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, _password: string, name: string): Promise<void> => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Check if user already exists
      const existingUsers = userManager.getAll();
      const existingUser = existingUsers.find(u => u.email === email);
      
      if (existingUser) {
        throw new Error('User with this email already exists');
      }
      
      const newUser: User = {
        id: '',
        email: email,
        name: name,
        role: 'customer',
        avatar: `https://img.heroui.chat/image/avatar?w=100&h=100&u=${Date.now()}`,
        phone: '',
        company: '',
        createdAt: '',
        updatedAt: ''
      };
      
      const createdUser = userManager.create(newUser);
      setUser(createdUser);
      
      // Store user session data
      localStorage.setItem('globex_current_user_id', createdUser.id);
      sessionStorage.setItem('currentUser', JSON.stringify(createdUser));
      sessionStorage.setItem('newUser', 'true');
      
      // Store registration data for profile completion
      const registrationData = {
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' '),
        email: email,
        joinDate: new Date().toISOString()
      };
      localStorage.setItem('registrationData', JSON.stringify(registrationData));
      
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('globex_current_user_id');
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('loginSuccess');
    sessionStorage.removeItem('newUser');
  };

  const refreshUser = () => {
    const storedUserId = localStorage.getItem('globex_current_user_id');
    if (storedUserId) {
      const storedUser = userManager.getById(storedUserId);
      if (storedUser) {
        setUser(storedUser);
        sessionStorage.setItem('currentUser', JSON.stringify(storedUser));
      }
    }
  };

  const value = {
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
