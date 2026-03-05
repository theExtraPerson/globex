/**
 * Authentication API Service
 * Handles user login, logout, and session management
 */

import { apiFetch, ApiResponse } from './api';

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
  createdAt: string;
}

export interface AuthResponse {
  user: AuthUser;
  access_token: string;
  refresh_token?: string;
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
  async register(data: any): Promise<AuthResponse> {
    const response = await apiFetch<AuthResponse>('/auth/register', {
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
  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiFetch<AuthUser>('/auth/me', {
      method: 'GET',
    });
    return response;
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<{ access_token: string }> {
    const refreshToken = sessionStorage.getItem('admin_refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiFetch<{ access_token: string }>('/auth/refresh', {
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
  async logout(): Promise<void> {
    try {
      await apiFetch<null>('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      sessionStorage.removeItem('admin_token');
      sessionStorage.removeItem('admin_refresh_token');
      sessionStorage.removeItem('currentUser');
    }
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!sessionStorage.getItem('admin_token');
  },

  /**
   * Get stored token
   */
  getToken(): string | null {
    return sessionStorage.getItem('admin_token');
  },
};
