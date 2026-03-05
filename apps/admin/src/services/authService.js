/**
 * Authentication API Service
 * Handles user login, logout, and session management
 */
import { apiFetch } from './api';
export const authService = {
    /**
     * Login with email and password
     */
    async login(email, password) {
        const response = await apiFetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        if (response.access_token) {
            sessionStorage.setItem('admin_token', response.access_token);
            if (response.refresh_token) {
                sessionStorage.setItem('admin_refresh_token', response.refresh_token);
            }
        }
        return response;
    },
    /**
     * Register a new admin account
     */
    async register(data) {
        const response = await apiFetch('/auth/register', {
            method: 'POST',
            body: JSON.stringify(data),
        });
        if (response.access_token) {
            sessionStorage.setItem('admin_token', response.access_token);
            if (response.refresh_token) {
                sessionStorage.setItem('admin_refresh_token', response.refresh_token);
            }
        }
        return response;
    },
    /**
     * Get current user info
     */
    async getCurrentUser() {
        const response = await apiFetch('/auth/me', {
            method: 'GET',
        });
        return response;
    },
    /**
     * Refresh authentication token
     */
    async refreshToken() {
        const refreshToken = sessionStorage.getItem('admin_refresh_token');
        if (!refreshToken) {
            throw new Error('No refresh token available');
        }
        const response = await apiFetch('/auth/refresh', {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
        });
        if (response.access_token) {
            sessionStorage.setItem('admin_token', response.access_token);
        }
        return response;
    },
    /**
     * Logout user
     */
    async logout() {
        try {
            await apiFetch('/auth/logout', {
                method: 'POST',
            });
        }
        catch (error) {
            console.error('Logout error:', error);
        }
        finally {
            sessionStorage.removeItem('admin_token');
            sessionStorage.removeItem('admin_refresh_token');
            sessionStorage.removeItem('currentUser');
        }
    },
    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return !!sessionStorage.getItem('admin_token');
    },
    /**
     * Get stored token
     */
    getToken() {
        return sessionStorage.getItem('admin_token');
    },
};
