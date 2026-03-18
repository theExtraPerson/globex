/**
 * Admin Context & Role-Based Access Control
 * Centralized admin state management with permissions
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  AdminUser,
  AdminRole,
  RolePermissions,
  AdminDashboardState,
  FilterState,
  COUNTRY_CONFIG
} from '../types/admin';
import { authService } from '../services/authService';

interface AdminContextType {
  // State
  state: AdminDashboardState;
  filters: FilterState;

  // User
  currentUser: AdminUser | null;
  role: AdminRole | null;
  permissions: RolePermissions | null;

  // Auth
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<boolean>;

  // Permissions
  hasPermission: (action: keyof RolePermissions) => boolean;
  canAccessCountry: (country: string) => boolean;
  canAccessShipment: (shipmentCountry?: string) => boolean;
  canAccessPage: (page: 'shipments' | 'quotes' | 'users' | 'analytics' | 'payments') => boolean;

  // Filters
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;

  // Country scope
  selectedCountries: string[];
  setSelectedCountries: (countries: string[]) => void;
  
  // User profile updates
  updateCurrentUser: (userData: Partial<AdminUser>) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};

// ========== ROLE PERMISSION MATRIX ==========

const ROLE_PERMISSIONS: Record<AdminRole, RolePermissions> = {
  ADMIN: {
    canViewAllShipments: true,
    canEditShipments: true,
    canViewAllQuotes: true,
    canApproveQuotes: true,
    canManageUsers: true,
    canViewAnalytics: true,
    canViewPayments: true,
    canManageCarriers: true,
    scope: 'GLOBAL',
  },
  DISPATCHER: {
    canViewAllShipments: true,
    canEditShipments: true,
    canViewAllQuotes: true,
    canApproveQuotes: false,
    canManageUsers: false,
    canViewAnalytics: true,
    canViewPayments: false,
    canManageCarriers: false,
    scope: 'COUNTRY_SPECIFIC',
    countries: [] // Will be set from user data
  },
  CARRIER: {
    canViewAllShipments: false,
    canEditShipments: true,
    canViewAllQuotes: false,
    canApproveQuotes: false,
    canManageUsers: false,
    canViewAnalytics: true,
    canViewPayments: false,
    canManageCarriers: false,
    scope: 'ASSIGNED_ONLY',
  },
  SUPPORT: {
    canViewAllShipments: true,
    canEditShipments: false,
    canViewAllQuotes: true,
    canApproveQuotes: false,
    canManageUsers: false,
    canViewAnalytics: false,
    canViewPayments: false,
    canManageCarriers: false,
    scope: 'GLOBAL',
  }
};

// ========== ADMIN PROVIDER ==========

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AdminDashboardState>({
    user: null,
    permissions: null,
    isLoading: true,
    selectedCountries: [],
  });

  const [filters, setFiltersState] = useState<FilterState>({});

  // ========== INITIALIZATION ==========

  useEffect(() => {
    const initAdmin = async () => {
      try {
        // Validate active session against backend /auth/me when token exists.
        if (authService.isAuthenticated()) {
          const me = await authService.getCurrentUser();
          const storedUser = sessionStorage.getItem('adminUser');
          const parsedStored = storedUser ? (JSON.parse(storedUser) as Partial<AdminUser>) : {};

          const user: AdminUser = {
            id: me.id,
            email: me.email,
            name: me.name,
            role: me.role as AdminRole,
            phone: me.phone,
            active: me.active ?? true,
            status: (me.active ?? true) ? 'ACTIVE' : 'INACTIVE',
            avatar:
              parsedStored.avatar ||
              `https://api.dicebear.com/9.x/avataaars/svg?seed=${me.id}`,
            country: parsedStored.country,
            createdAt: me.createdAt ? new Date(me.createdAt) : new Date(),
            updatedAt: me.updatedAt ? new Date(me.updatedAt) : new Date(),
          };

          const permissions = ROLE_PERMISSIONS[user.role];

          // Set country scope for dispatchers
          if (user.role === 'DISPATCHER' && user.country) {
            permissions.countries = [user.country];
          }

          setState(prev => ({
            ...prev,
            user,
            permissions,
            selectedCountries: permissions.countries || [],
            isLoading: false
          }));

          sessionStorage.setItem('adminUser', JSON.stringify(user));
        } else {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } catch (error) {
        console.error('Error initializing admin:', error);
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: 'Failed to load admin session'
        }));
      }
    };

    initAdmin();
  }, []);

  // ========== AUTHENTICATION ==========

  const login = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      // Call real authentication API
      const authResponse = await authService.login(email, password);

      // Map backend user to AdminUser type
      const adminUser: AdminUser = {
        id: authResponse.user.id,
        email: authResponse.user.email,
        name: authResponse.user.name,
        role: authResponse.user.role as AdminRole,
        country: authResponse.user.country,
        avatar: authResponse.user.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${authResponse.user.id}`,
        active: true,
        status: 'ACTIVE',
        createdAt: authResponse.user.createdAt ? new Date(authResponse.user.createdAt) : new Date(),
        updatedAt: new Date()
      };

      const permissions = { ...ROLE_PERMISSIONS[adminUser.role] };
      if (adminUser.role === 'DISPATCHER' && adminUser.country) {
        permissions.countries = [adminUser.country];
      }

      setState(prev => ({
        ...prev,
        user: adminUser,
        permissions,
        selectedCountries: permissions.countries || [],
        isLoading: false,
        error: undefined
      }));

      sessionStorage.setItem('adminUser', JSON.stringify(adminUser));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: message
      }));
      throw error;
    }
  }, []);

  const register = useCallback(async (data: any) => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const authResponse = await authService.register(data);

      const adminUser: AdminUser = {
        id: authResponse.user.id,
        email: authResponse.user.email,
        name: authResponse.user.name,
        role: authResponse.user.role as AdminRole,
        country: authResponse.user.country,
        avatar: authResponse.user.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${authResponse.user.id}`,
        active: true,
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const permissions = { ...ROLE_PERMISSIONS[adminUser.role] };

      setState(prev => ({
        ...prev,
        user: adminUser,
        permissions,
        selectedCountries: permissions.countries || [],
        isLoading: false,
        error: undefined
      }));

      sessionStorage.setItem('adminUser', JSON.stringify(adminUser));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    sessionStorage.removeItem('adminUser');
    setState(prev => ({
      ...prev,
      user: null,
      permissions: null,
      selectedCountries: [],
      error: undefined
    }));
  }, []);

  const checkAuth = useCallback(async (): Promise<boolean> => {
    if (!authService.isAuthenticated()) {
      return false;
    }

    try {
      await authService.getCurrentUser();
      return true;
    } catch {
      return false;
    }
  }, []);

  // ========== PERMISSIONS ==========

  const hasPermission = useCallback((action: keyof RolePermissions): boolean => {
    if (!state.permissions) return false;
    const permission = state.permissions[action];
    return typeof permission === 'boolean' ? permission : false;
  }, [state.permissions]);

  const canAccessCountry = useCallback((country: string): boolean => {
    if (!state.permissions) return false;

    if (state.permissions.scope === 'GLOBAL') {
      return true;
    }

    if (state.permissions.scope === 'COUNTRY_SPECIFIC') {
      return state.selectedCountries.includes(country);
    }

    return false;
  }, [state.permissions, state.selectedCountries]);

  const canAccessShipment = useCallback((shipmentCountry?: string): boolean => {
    if (!state.permissions) return false;

    // ADMIN and SUPPORT have global access
    if (state.permissions.scope === 'GLOBAL') {
      return true;
    }

    // DISPATCHER: Country-specific access based on origin OR destination
    if (state.permissions.scope === 'COUNTRY_SPECIFIC' && shipmentCountry) {
      return state.selectedCountries.includes(shipmentCountry);
    }

    // CARRIER: Only assigned shipments (handled by backend query)
    return false;
  }, [state.permissions, state.selectedCountries]);

  // Enhanced permission check with role guard
  const canAccessPage = useCallback((page: 'shipments' | 'quotes' | 'users' | 'analytics' | 'payments'): boolean => {
    if (!state.user || !state.permissions) return false;

    const role = state.user.role;
    
    // Page-level access control matrix
    const PAGE_ACCESS: Record<typeof page, AdminRole[]> = {
      shipments: ['ADMIN', 'DISPATCHER', 'SUPPORT'],
      quotes: ['ADMIN', 'DISPATCHER'],
      users: ['ADMIN'],
      analytics: ['ADMIN', 'DISPATCHER'],
      payments: ['ADMIN'],
    };

    return PAGE_ACCESS[page].includes(role);
  }, [state.user, state.permissions]);

  // ========== FILTERS ==========

  const setFilters = useCallback((newFilters: Partial<FilterState>) => {
    setFiltersState(prev => ({
      ...prev,
      ...newFilters
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState({});
  }, []);

  // ========== COUNTRY SCOPE ==========

  const setSelectedCountries = useCallback((countries: string[]) => {
    if (state.permissions?.scope === 'GLOBAL') {
      setState(prev => ({
        ...prev,
        selectedCountries: countries
      }));
    } else if (state.permissions?.scope === 'COUNTRY_SPECIFIC' && state.user?.country) {
      // Dispatchers can only select their own country
      setState(prev => ({
        ...prev,
        selectedCountries: [state.user!.country!]
      }));
    }
  }, [state.permissions?.scope, state.user?.country]);

  // ========== USER PROFILE UPDATES ==========

  const updateCurrentUser = useCallback((userData: Partial<AdminUser>) => {
    setState(prev => {
      const updatedUser = prev.user ? { ...prev.user, ...userData } : null;
      
      // Update permissions if role changed and it's an admin role
      let updatedPermissions = prev.permissions;
      if (updatedUser?.role && updatedUser.role !== prev.user?.role) {
        // Only update permissions for admin roles (ADMIN, DISPATCHER, SUPPORT, CARRIER)
        if (['ADMIN', 'DISPATCHER', 'SUPPORT', 'CARRIER'].includes(updatedUser.role)) {
          updatedPermissions = ROLE_PERMISSIONS[updatedUser.role as AdminRole];
          if (updatedUser.role === 'DISPATCHER' && updatedUser.country) {
            updatedPermissions.countries = [updatedUser.country];
          }
        }
      }

      return {
        ...prev,
        user: updatedUser,
        permissions: updatedPermissions,
        selectedCountries: updatedPermissions?.countries || prev.selectedCountries
      };
    });

    // Also update sessionStorage
    const storedUser = sessionStorage.getItem('adminUser');
    if (storedUser) {
      const parsedStored = JSON.parse(storedUser) as Partial<AdminUser>;
      const updatedStored = { ...parsedStored, ...userData };
      sessionStorage.setItem('adminUser', JSON.stringify(updatedStored));
    }
  }, []);

  const value: AdminContextType = {
    state,
    filters,
    currentUser: state.user || null,
    role: state.user?.role || null,
    permissions: state.permissions || null,
    login,
    register,
    logout,
    checkAuth,
    hasPermission,
    canAccessCountry,
    canAccessShipment,
    canAccessPage,
    setFilters,
    clearFilters,
    selectedCountries: state.selectedCountries,
    setSelectedCountries,
    updateCurrentUser
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};

export default AdminContext;
