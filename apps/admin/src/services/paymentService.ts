/**
 * Payments API Service
 * Handles payment tracking and management
 */

import { apiFetch, ApiResponse, PaginatedResponse } from './api';

export interface Payment {
  id: string;
  invoiceId: string;
  customer: string;
  email: string;
  amount: number;
  currency: string;
  method: string;
  status: 'COMPLETED' | 'PENDING' | 'OVERDUE' | 'REFUNDED';
  date: string;
  dueDate: string;
  description: string;
  reference: string;
}

export interface PaymentFilters {
  status?: string;
  page?: number;
  limit?: number;
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface PaymentStats {
  completed: number;
  pending: number;
  overdue: number;
  totalReceived: number;
}

export const paymentService = {
  /**
   * Get all payments with optional filtering
   */
  async getPayments(filters?: PaymentFilters): Promise<PaginatedResponse<Payment>> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<ApiResponse<PaginatedResponse<Payment>>>(
      `/payments${queryString}`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get single payment by ID
   */
  async getPayment(id: string): Promise<Payment> {
    const response = await apiFetch<ApiResponse<Payment>>(`/payments/${id}`, {
      method: 'GET',
    });
    return response.data;
  },

  /**
   * Get payment statistics
   */
  async getStats(): Promise<PaymentStats> {
    const response = await apiFetch<ApiResponse<PaymentStats>>(`/payments/stats`, {
      method: 'GET',
    });
    return response.data;
  },

  /**
   * Update payment status
   */
  async updatePaymentStatus(
    id: string,
    status: 'COMPLETED' | 'PENDING' | 'OVERDUE' | 'REFUNDED'
  ): Promise<Payment> {
    const response = await apiFetch<ApiResponse<Payment>>(`/payments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return response.data;
  },

  /**
   * Mark payment as received
   */
  async markAsReceived(id: string, amount: number, method: string): Promise<Payment> {
    const response = await apiFetch<ApiResponse<Payment>>(`/payments/${id}/mark-received`, {
      method: 'POST',
      body: JSON.stringify({ amount, method, date: new Date().toISOString() }),
    });
    return response.data;
  },

  /**
   * Send payment reminder
   */
  async sendReminder(id: string): Promise<{ success: boolean }> {
    const response = await apiFetch<ApiResponse<{ success: boolean }>>(
      `/payments/${id}/send-reminder`,
      { method: 'POST' }
    );
    return response.data;
  },

  /**
   * Export payments as CSV
   */
  async exportPayments(filters?: PaymentFilters): Promise<Blob> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const token = sessionStorage.getItem('admin_token');

    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'}/payments/export${queryString}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Export failed');
    }

    return response.blob();
  },
};
