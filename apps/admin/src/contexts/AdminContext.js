import { jsx as _jsx } from "react/jsx-runtime";
/**
 * Admin Context & Role-Based Access Control
 * Centralized admin state management with permissions
 */
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authService } from '../services/authService';
const AdminContext = createContext(undefined);
export const useAdmin = () => {
    const context = useContext(AdminContext);
    if (!context) {
        throw new Error('useAdmin must be used within AdminProvider');
    }
    return context;
};
// ========== ROLE PERMISSION MATRIX ==========
const ROLE_PERMISSIONS = {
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
export const AdminProvider = ({ children }) => {
    const [state, setState] = useState({
        user: null,
        permissions: null,
        isLoading: true,
        selectedCountries: [],
    });
    const [filters, setFiltersState] = useState({});
    // ========== INITIALIZATION ==========
    useEffect(() => {
        const initAdmin = async () => {
            try {
                // Try to restore session
                const storedUser = sessionStorage.getItem('adminUser');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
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
                }
                else {
                    setState(prev => ({ ...prev, isLoading: false }));
                }
            }
            catch (error) {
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
    const login = useCallback(async (email, password) => {
        setState(prev => ({ ...prev, isLoading: true }));
        try {
            // Call real authentication API
            const authResponse = await authService.login(email, password);
            const adminUser = {
                id: authResponse.user.id,
                email: authResponse.user.email,
                name: authResponse.user.name,
                role: authResponse.user.role,
                country: authResponse.user.country,
                avatar: authResponse.user.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${authResponse.user.id}`,
                active: true,
                createdAt: new Date(),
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
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Login failed';
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: message
            }));
            throw error;
        }
    }, []);
    const register = useCallback(async (data) => {
        setState(prev => ({ ...prev, isLoading: true }));
        try {
            const authResponse = await authService.register(data);
            const adminUser = {
                id: authResponse.user.id,
                email: authResponse.user.email,
                name: authResponse.user.name,
                role: authResponse.user.role,
                country: authResponse.user.country,
                avatar: authResponse.user.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${authResponse.user.id}`,
                active: true,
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
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Registration failed';
            setState(prev => ({ ...prev, isLoading: false, error: message }));
            throw error;
        }
    }, []);
    const logout = useCallback(() => {
        sessionStorage.removeItem('adminUser');
        setState(prev => ({
            ...prev,
            user: null,
            permissions: null,
            selectedCountries: [],
            error: undefined
        }));
    }, []);
    const checkAuth = useCallback(async () => {
        return state.user !== null && state.permissions !== null;
    }, [state.user, state.permissions]);
    // ========== PERMISSIONS ==========
    const hasPermission = useCallback((action) => {
        if (!state.permissions)
            return false;
        const permission = state.permissions[action];
        return typeof permission === 'boolean' ? permission : false;
    }, [state.permissions]);
    const canAccessCountry = useCallback((country) => {
        if (!state.permissions)
            return false;
        if (state.permissions.scope === 'GLOBAL') {
            return true;
        }
        if (state.permissions.scope === 'COUNTRY_SPECIFIC') {
            return state.selectedCountries.includes(country);
        }
        return false;
    }, [state.permissions, state.selectedCountries]);
    const canAccessShipment = useCallback((shipmentCountry) => {
        if (!state.permissions)
            return false;
        if (state.permissions.scope === 'GLOBAL') {
            return true;
        }
        if (shipmentCountry) {
            return canAccessCountry(shipmentCountry);
        }
        return false;
    }, [state.permissions, canAccessCountry]);
    // ========== FILTERS ==========
    const setFilters = useCallback((newFilters) => {
        setFiltersState(prev => ({
            ...prev,
            ...newFilters
        }));
    }, []);
    const clearFilters = useCallback(() => {
        setFiltersState({});
    }, []);
    // ========== COUNTRY SCOPE ==========
    const setSelectedCountries = useCallback((countries) => {
        if (state.permissions?.scope === 'GLOBAL') {
            setState(prev => ({
                ...prev,
                selectedCountries: countries
            }));
        }
        else if (state.permissions?.scope === 'COUNTRY_SPECIFIC' && state.user?.country) {
            // Dispatchers can only select their own country
            setState(prev => ({
                ...prev,
                selectedCountries: [state.user.country]
            }));
        }
    }, [state.permissions?.scope, state.user?.country]);
    const value = {
        state,
        filters,
        currentUser: state.user || null,
        role: state.user?.role || null,
        permissions: state.permissions || null,
        login,
        logout,
        register,
        checkAuth,
        hasPermission,
        canAccessCountry,
        canAccessShipment,
        setFilters,
        clearFilters,
        selectedCountries: state.selectedCountries,
        setSelectedCountries
    };
    return (_jsx(AdminContext.Provider, { value: value, children: children }));
};
export default AdminContext;
