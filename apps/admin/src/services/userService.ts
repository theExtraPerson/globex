/**
 * Users API Service
 * Handles user management operations
 */

import { apiFetch, PaginatedResponse } from './api';
import { AdminUser } from '../types/admin';

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  role: 'ADMIN' | 'DISPATCHER' | 'CARRIER' | 'SUPPORT' | 'CUSTOMER';
  phone?: string;
  company?: string;
}

export interface UpdateUserRequest {
  name?: string;
  role?: string;
  phone?: string;
  company?: string;
  active?: boolean;
}

export interface UserFilters {
  role?: string;
  status?: string;
  page?: number;
  limit?: number;
  search?: string;
}

interface BackendUser {
  id: string;
  email: string;
  name: string;
  role: AdminUser['role'];
  phone?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

const toAdminUser = (user: BackendUser): AdminUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  phone: user.phone,
  active: user.active,
  createdAt: new Date(user.createdAt),
  updatedAt: new Date(user.updatedAt),
  status: 'ACTIVE'
});

export const userService = {
  /**
   * Get all users with optional filtering
   */
  async getUsers(filters?: UserFilters): Promise<PaginatedResponse<AdminUser>> {
    const params = new URLSearchParams();
    if (filters?.role) params.append('role', filters.role);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<{ data: BackendUser[]; total: number; page: number }>(
      `/users${queryString}`,
      { method: 'GET' }
    );
    const mapped = response.data.map(toAdminUser);

    const filteredData =
      filters?.search ?
        mapped.filter((user) =>
          [user.name, user.email, user.phone]
            .filter(Boolean)
            .some((field) => field!.toLowerCase().includes(filters.search!.toLowerCase()))
        )
      : mapped;

    return {
      data: filteredData,
      total: response.total,
      page: response.page,
      limit: filters?.limit || filteredData.length,
      pages: Math.ceil(response.total / (filters?.limit || filteredData.length || 1)),
    };
  },

  /**
   * Get single user by ID
   */
  async getUser(id: string): Promise<AdminUser> {
    const response = await apiFetch<BackendUser>(`/users/${id}`, {
      method: 'GET',
    });
    return toAdminUser(response);
  },

  /**
   * Create new user
   */
  async createUser(data: CreateUserRequest): Promise<AdminUser> {
    const response = await apiFetch<BackendUser>(`/users`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return toAdminUser(response);
  },

  /**
   * Update user
   */
  async updateUser(id: string, data: UpdateUserRequest): Promise<AdminUser> {
    const response = await apiFetch<BackendUser>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return toAdminUser(response);
  },

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<void> {
    await apiFetch<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Change user password
   */
  async changePassword(_id: string, _currentPassword: string, _newPassword: string): Promise<void> {
    throw new Error('Password change endpoint is not implemented in backend/users controller');
  },

  /**
   * Reset user password (admin only)
   */
  async resetPassword(_id: string): Promise<{ tempPassword: string }> {
    throw new Error('Password reset endpoint is not implemented in backend/users controller');
  },

  /**
   * Search users
   */
  async searchUsers(query: string): Promise<AdminUser[]> {
    const users = await this.getUsers({ page: 1, limit: 200, search: query });
    return users.data;
  },

  /**
   * Deactivate user (supported backend endpoint)
   */
  async deactivateUser(id: string): Promise<AdminUser> {
    const response = await apiFetch<BackendUser>(`/users/${id}/deactivate`, {
      method: 'POST',
    });
    return toAdminUser(response);
  },

  /**
   * Activate user (supported backend endpoint)
   */
  async activateUser(id: string): Promise<AdminUser> {
    const response = await apiFetch<BackendUser>(`/users/${id}/activate`, {
      method: 'POST',
    });
    return toAdminUser(response);
  },
};
