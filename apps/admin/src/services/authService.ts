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
    const response = await apiFetch<ApiResponse<AuthResponse>>('/auth/login', {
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
  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiFetch<ApiResponse<AuthUser>>('/auth/me', {
      method: 'GET',
    });
    return response.data;
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<{ access_token: string }> {
    const refreshToken = sessionStorage.getItem('admin_refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiFetch<ApiResponse<{ access_token: string }>>('/auth/refresh', {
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
  async logout(): Promise<void> {
    try {
      await apiFetch<ApiResponse<null>>('/auth/logout', {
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
