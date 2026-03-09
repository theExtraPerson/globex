/**
 * Quotes API Service
 * Handles all quote-related API calls
 */

import { apiFetch, PaginatedResponse } from './api';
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

interface BackendQuote {
  id: string;
  userId?: string;
  origin: string;
  destination: string;
  weight: number;
  dimensions?: string;
  description?: string;
  cadPrice: number;
  ugxPrice: number;
  status: QuoteStatus;
  validUntil: string;
  createdAt: string;
}

const toAdminQuote = (quote: BackendQuote): AdminQuote => ({
  id: quote.id,
  customerId: quote.userId || '',
  customerName: 'N/A',
  customerEmail: '',
  origin: quote.origin,
  destination: quote.destination,
  weight: quote.weight,
  dimensions: quote.dimensions || '',
  description: quote.description,
  cadPrice: quote.cadPrice,
  ugxPrice: quote.ugxPrice,
  status: quote.status,
  validUntil: new Date(quote.validUntil),
  createdAt: new Date(quote.createdAt),
});

export const quoteService = {
  /**
   * Get all quotes with optional filtering
   */
  async getQuotes(filters?: QuoteFilters): Promise<PaginatedResponse<AdminQuote>> {
    const params = new URLSearchParams();
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<PaginatedResponse<BackendQuote>>(
      `/quotes${queryString}`,
      { method: 'GET' }
    );
    const mapped = response.data.map(toAdminQuote);

    if (filters?.status) {
      return {
        ...response,
        data: mapped.filter((quote) => quote.status === filters.status),
      };
    }

    return { ...response, data: mapped };
  },

  /**
   * Get single quote by ID
   */
  async getQuote(id: string): Promise<AdminQuote> {
    const response = await apiFetch<BackendQuote>(`/quotes/${id}`, {
      method: 'GET',
    });
    return toAdminQuote(response);
  },

  /**
   * Approve a quote
   */
  async approveQuote(id: string, notes?: string): Promise<AdminQuote> {
    await apiFetch<{ shipmentId: string; trackingNumber: string }>(`/quotes/${id}/convert`, {
      method: 'POST',
    });

    // Fetch updated quote, which should now be ACCEPTED after conversion.
    return this.getQuote(id);
  },

  /**
   * Reject a quote
   */
  async rejectQuote(id: string, reason: string): Promise<AdminQuote> {
    await this.deleteQuote(id);
    return this.getQuote(id);
  },

  /**
   * Convert quote to shipment
   */
  async convertToShipment(quoteId: string): Promise<{ shipmentId: string; trackingNumber: string }> {
    return apiFetch<{ shipmentId: string; trackingNumber: string }>(
      `/quotes/${quoteId}/convert`,
      { method: 'POST' }
    );
  },

  /**
   * Update quote
   */
  async updateQuote(id: string, data: Partial<AdminQuote>): Promise<AdminQuote> {
    const response = await apiFetch<BackendQuote>(`/quotes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    return toAdminQuote(response);
  },

  /**
   * Delete quote
   */
  async deleteQuote(id: string): Promise<void> {
    await apiFetch<void>(`/quotes/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Get pending quotes count
   */
  async getPendingCount(): Promise<number> {
    const response = await this.getQuotes({ page: 1, limit: 100 });
    return response.data.filter((quote) => quote.status === 'PENDING').length;
  },
};
