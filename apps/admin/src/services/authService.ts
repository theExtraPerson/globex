/**
 * Authentication API Service
 * Handles user login, logout, and session management
 */

import { apiFetch } from './api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'DISPATCHER' | 'CARRIER' | 'SUPPORT' | 'CUSTOMER';
  country?: string;
  avatar?: string;
  phone?: string;
  company?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: AuthUser;
}

export const authService = {
  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    // Store user in sessionStorage so isAuthenticated() works
    if (response?.user) {
      sessionStorage.setItem('currentUser', JSON.stringify(response.user));
    }

    return response;
  },

  /**
   * Register a new admin account
   */
  async register(data: any): Promise<AuthResponse> {
    const response = await apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    // Store user in sessionStorage on registration
    if (response?.user) {
      sessionStorage.setItem('currentUser', JSON.stringify(response.user));
    }

    return response;
  },

  /**
   * Get current user info
   */
  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiFetch<AuthUser>('/auth/me', {
      method: 'GET',
    });
    return response;
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<{ access_token: string; refresh_token?: string }> {
    const response = await apiFetch<{ access_token: string; refresh_token?: string }>('/auth/refresh', {
      method: 'POST',
    });

    return response;
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout errors — clear local state regardless
    } finally {
      sessionStorage.removeItem('currentUser');
      sessionStorage.removeItem('adminUser');
    }
  },

  /**
   * Change user password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiFetch('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!sessionStorage.getItem('currentUser');
  },

  /**
   * Get stored token
   */
  getToken(): string | null {
    return null;
  },
};
