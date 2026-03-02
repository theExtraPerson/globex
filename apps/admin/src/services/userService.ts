/**
 * Users API Service
 * Handles user management operations
 */

import { apiFetch, ApiResponse, PaginatedResponse } from './api';
import { AdminUser } from '../types/admin';

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  role: 'ADMIN' | 'DISPATCHER' | 'CARRIER' | 'SUPPORT' | 'CUSTOMER';
  country?: string;
}

export interface UpdateUserRequest {
  name?: string;
  role?: string;
  country?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
}

export interface UserFilters {
  role?: string;
  status?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export const userService = {
  /**
   * Get all users with optional filtering
   */
  async getUsers(filters?: UserFilters): Promise<PaginatedResponse<AdminUser>> {
    const params = new URLSearchParams();
    if (filters?.role) params.append('role', filters.role);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.search) params.append('search', filters.search);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<ApiResponse<PaginatedResponse<AdminUser>>>(
      `/users${queryString}`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get single user by ID
   */
  async getUser(id: string): Promise<AdminUser> {
    const response = await apiFetch<ApiResponse<AdminUser>>(`/users/${id}`, {
      method: 'GET',
    });
    return response.data;
  },

  /**
   * Create new user
   */
  async createUser(data: CreateUserRequest): Promise<AdminUser> {
    const response = await apiFetch<ApiResponse<AdminUser>>(`/users`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * Update user
   */
  async updateUser(id: string, data: UpdateUserRequest): Promise<AdminUser> {
    const response = await apiFetch<ApiResponse<AdminUser>>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<void> {
    await apiFetch<ApiResponse<null>>(`/users/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Change user password
   */
  async changePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    await apiFetch<ApiResponse<null>>(`/users/${id}/change-password`, {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  /**
   * Reset user password (admin only)
   */
  async resetPassword(id: string): Promise<{ tempPassword: string }> {
    const response = await apiFetch<ApiResponse<{ tempPassword: string }>>(
      `/users/${id}/reset-password`,
      { method: 'POST' }
    );
    return response.data;
  },

  /**
   * Search users
   */
  async searchUsers(query: string): Promise<AdminUser[]> {
    const response = await apiFetch<ApiResponse<AdminUser[]>>(
      `/users/search?q=${encodeURIComponent(query)}`,
      { method: 'GET' }
    );
    return response.data;
  },
};
