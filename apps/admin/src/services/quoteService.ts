/**
 * Quotes API Service
 * Handles all quote-related API calls
 */

import { apiFetch, ApiResponse, PaginatedResponse } from './api';
import { AdminQuote, QuoteStatus } from '../types/admin';

export interface QuoteFilters {
  status?: QuoteStatus;
  page?: number;
  limit?: number;
  search?: string;
}

export interface QuoteDecision {
  quoteId: string;
  status: 'ACCEPTED' | 'REJECTED';
  notes: string;
}

export const quoteService = {
  /**
   * Get all quotes with optional filtering
   */
  async getQuotes(filters?: QuoteFilters): Promise<PaginatedResponse<AdminQuote>> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.search) params.append('search', filters.search);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<ApiResponse<PaginatedResponse<AdminQuote>>>(
      `/quotes${queryString}`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get single quote by ID
   */
  async getQuote(id: string): Promise<AdminQuote> {
    const response = await apiFetch<ApiResponse<AdminQuote>>(`/quotes/${id}`, {
      method: 'GET',
    });
    return response.data;
  },

  /**
   * Approve a quote
   */
  async approveQuote(id: string, notes?: string): Promise<AdminQuote> {
    const response = await apiFetch<ApiResponse<AdminQuote>>(`/quotes/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ notes, status: 'ACCEPTED' }),
    });
    return response.data;
  },

  /**
   * Reject a quote
   */
  async rejectQuote(id: string, reason: string): Promise<AdminQuote> {
    const response = await apiFetch<ApiResponse<AdminQuote>>(`/quotes/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason, status: 'REJECTED' }),
    });
    return response.data;
  },

  /**
   * Convert quote to shipment
   */
  async convertToShipment(quoteId: string): Promise<{ shipmentId: string }> {
    const response = await apiFetch<ApiResponse<{ shipmentId: string }>>(
      `/quotes/${quoteId}/convert-to-shipment`,
      { method: 'POST' }
    );
    return response.data;
  },

  /**
   * Update quote
   */
  async updateQuote(id: string, data: Partial<AdminQuote>): Promise<AdminQuote> {
    const response = await apiFetch<ApiResponse<AdminQuote>>(`/quotes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * Delete quote
   */
  async deleteQuote(id: string): Promise<void> {
    await apiFetch<ApiResponse<null>>(`/quotes/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Get pending quotes count
   */
  async getPendingCount(): Promise<number> {
    const response = await apiFetch<ApiResponse<{ count: number }>>(
      `/quotes/pending/count`,
      { method: 'GET' }
    );
    return response.data.count;
  },
};
