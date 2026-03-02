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
        if (response.data.access_token) {
            sessionStorage.setItem('admin_token', response.data.access_token);
            if (response.data.refresh_token) {
                sessionStorage.setItem('admin_refresh_token', response.data.refresh_token);
            }
        }
        return response.data;
    },
    /**
     * Get current user info
     */
    async getCurrentUser() {
        const response = await apiFetch('/auth/me', {
            method: 'GET',
        });
        return response.data;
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
        if (response.data.access_token) {
            sessionStorage.setItem('admin_token', response.data.access_token);
        }
        return response.data;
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
