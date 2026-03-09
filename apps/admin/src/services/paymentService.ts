/**
 * Payments API Service
 * Handles payment tracking and management
 */

import { apiFetch, PaginatedResponse } from './api';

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
  totalRevenue: number;
  totalAttempts: number;
  successfulPayments: number;
  failedPayments: number;
  pending: number;
}

interface PaymentListResponse {
  payments: BackendPayment[];
  total: number;
  limit: number;
  offset: number;
}

interface BackendPayment {
  id: string;
  invoiceId: string;
  amount: number;
  currency: string;
  provider: string;
  status: string;
  transactionId: string;
  createdAt: string;
  invoice?: {
    dueDate?: string;
  };
}

const toPayment = (payment: BackendPayment): Payment => ({
  id: payment.id,
  invoiceId: payment.invoiceId,
  customer: '',
  email: '',
  amount: payment.amount,
  currency: payment.currency,
  method: payment.provider,
  status:
    payment.status === 'SUCCEEDED' ? 'COMPLETED'
    : payment.status === 'FAILED' ? 'OVERDUE'
    : payment.status === 'REFUNDED' ? 'REFUNDED'
    : 'PENDING',
  date: payment.createdAt,
  dueDate: payment.invoice?.dueDate || '',
  description: '',
  reference: payment.transactionId,
});

export const paymentService = {
  /**
   * Get all payments with optional filtering
   */
  async getPayments(filters?: PaymentFilters): Promise<PaginatedResponse<Payment>> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);

    const limit = filters?.limit ?? 20;
    const offset = filters?.page ? (filters.page - 1) * limit : 0;
    params.append('limit', limit.toString());
    params.append('offset', offset.toString());

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<PaymentListResponse>(
      `/payments${queryString}`,
      { method: 'GET' }
    );

    const mapped = response.payments.map(toPayment);

    const data =
      filters?.search ?
        mapped.filter((payment) =>
          [payment.customer, payment.email, payment.reference]
            .filter(Boolean)
            .some((field) => field.toLowerCase().includes(filters.search!.toLowerCase()))
        )
      : mapped;

    return {
      data,
      total: response.total,
      page: Math.floor(response.offset / response.limit) + 1,
      limit: response.limit,
      pages: Math.ceil(response.total / response.limit),
    };
  },

  /**
   * Get single payment by ID
   */
  async getPayment(id: string): Promise<Payment> {
    const response = await apiFetch<BackendPayment>(`/payments/${id}`, {
      method: 'GET',
    });
    return toPayment(response);
  },

  /**
   * Get payment statistics
   */
  async getStats(): Promise<PaymentStats> {
    const response = await apiFetch<{
      totalRevenue: number;
      totalAttempts: number;
      successfulPayments: number;
      failedPayments: number;
      pendingPayments: number;
    }>(`/payments/stats/overview`, {
      method: 'GET',
    });

    return {
      totalRevenue: response.totalRevenue,
      totalAttempts: response.totalAttempts,
      successfulPayments: response.successfulPayments,
      failedPayments: response.failedPayments,
      pending: response.pendingPayments,
    };
  },

  /**
   * Update payment status
   */
  async updatePaymentStatus(
    _id: string,
    _status: 'COMPLETED' | 'PENDING' | 'OVERDUE' | 'REFUNDED'
  ): Promise<Payment> {
    throw new Error('Payment status update endpoint is not implemented in backend/payments controller');
  },

  /**
   * Mark payment as received
   */
  async markAsReceived(_id: string, _amount: number, _method: string): Promise<Payment> {
    throw new Error('Mark-as-received endpoint is not implemented in backend/payments controller');
  },

  /**
   * Send payment reminder
   */
  async sendReminder(_id: string): Promise<{ success: boolean }> {
    throw new Error('Payment reminder endpoint is not implemented in backend/payments controller');
  },

  /**
   * Export payments as CSV
   */
  async exportPayments(filters?: PaymentFilters): Promise<Blob> {
    const payments = await this.getPayments(filters);
    return new Blob([JSON.stringify(payments.data, null, 2)], {
      type: 'application/json',
    });
  },
};
