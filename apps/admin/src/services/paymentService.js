/**
 * Payments API Service
 * Handles payment tracking and management
 */
import { apiFetch } from './api';
export const paymentService = {
    /**
     * Get all payments with optional filtering
     */
    async getPayments(filters) {
        const params = new URLSearchParams();
        if (filters?.status)
            params.append('status', filters.status);
        if (filters?.page)
            params.append('page', filters.page.toString());
        if (filters?.limit)
            params.append('limit', filters.limit.toString());
        if (filters?.search)
            params.append('search', filters.search);
        if (filters?.startDate)
            params.append('startDate', filters.startDate);
        if (filters?.endDate)
            params.append('endDate', filters.endDate);
        const queryString = params.toString() ? `?${params.toString()}` : '';
        const response = await apiFetch(`/payments${queryString}`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get single payment by ID
     */
    async getPayment(id) {
        const response = await apiFetch(`/payments/${id}`, {
            method: 'GET',
        });
        return response.data;
    },
    /**
     * Get payment statistics
     */
    async getStats() {
        const response = await apiFetch(`/payments/stats`, {
            method: 'GET',
        });
        return response.data;
    },
    /**
     * Update payment status
     */
    async updatePaymentStatus(id, status) {
        const response = await apiFetch(`/payments/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
        });
        return response.data;
    },
    /**
     * Mark payment as received
     */
    async markAsReceived(id, amount, method) {
        const response = await apiFetch(`/payments/${id}/mark-received`, {
            method: 'POST',
            body: JSON.stringify({ amount, method, date: new Date().toISOString() }),
        });
        return response.data;
    },
    /**
     * Send payment reminder
     */
    async sendReminder(id) {
        const response = await apiFetch(`/payments/${id}/send-reminder`, { method: 'POST' });
        return response.data;
    },
    /**
     * Export payments as CSV
     */
    async exportPayments(filters) {
        const params = new URLSearchParams();
        if (filters?.status)
            params.append('status', filters.status);
        if (filters?.startDate)
            params.append('startDate', filters.startDate);
        if (filters?.endDate)
            params.append('endDate', filters.endDate);
        const queryString = params.toString() ? `?${params.toString()}` : '';
        const token = sessionStorage.getItem('admin_token');
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'}/payments/export${queryString}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) {
            throw new Error('Export failed');
        }
        return response.blob();
    },
};
