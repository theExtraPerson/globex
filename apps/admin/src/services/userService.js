/**
 * Users API Service
 * Handles user management operations
 */
import { apiFetch } from './api';
export const userService = {
    /**
     * Get all users with optional filtering
     */
    async getUsers(filters) {
        const params = new URLSearchParams();
        if (filters?.role)
            params.append('role', filters.role);
        if (filters?.status)
            params.append('status', filters.status);
        if (filters?.page)
            params.append('page', filters.page.toString());
        if (filters?.limit)
            params.append('limit', filters.limit.toString());
        if (filters?.search)
            params.append('search', filters.search);
        const queryString = params.toString() ? `?${params.toString()}` : '';
        const response = await apiFetch(`/users${queryString}`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get single user by ID
     */
    async getUser(id) {
        const response = await apiFetch(`/users/${id}`, {
            method: 'GET',
        });
        return response.data;
    },
    /**
     * Create new user
     */
    async createUser(data) {
        const response = await apiFetch(`/users`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
        return response.data;
    },
    /**
     * Update user
     */
    async updateUser(id, data) {
        const response = await apiFetch(`/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
        return response.data;
    },
    /**
     * Delete user
     */
    async deleteUser(id) {
        await apiFetch(`/users/${id}`, {
            method: 'DELETE',
        });
    },
    /**
     * Change user password
     */
    async changePassword(id, currentPassword, newPassword) {
        await apiFetch(`/users/${id}/change-password`, {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword }),
        });
    },
    /**
     * Reset user password (admin only)
     */
    async resetPassword(id) {
        const response = await apiFetch(`/users/${id}/reset-password`, { method: 'POST' });
        return response.data;
    },
    /**
     * Search users
     */
    async searchUsers(query) {
        const response = await apiFetch(`/users/search?q=${encodeURIComponent(query)}`, { method: 'GET' });
        return response.data;
    },
};
