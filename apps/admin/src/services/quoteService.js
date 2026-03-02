/**
 * Quotes API Service
 * Handles all quote-related API calls
 */
import { apiFetch } from './api';
export const quoteService = {
    /**
     * Get all quotes with optional filtering
     */
    async getQuotes(filters) {
        const params = new URLSearchParams();
        if (filters?.status)
            params.append('status', filters.status);
        if (filters?.page)
            params.append('page', filters.page.toString());
        if (filters?.limit)
            params.append('limit', filters.limit.toString());
        if (filters?.search)
            params.append('search', filters.search);
        const queryString = params.toString() ? `?${params.toString()}` : '';
        const response = await apiFetch(`/quotes${queryString}`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get single quote by ID
     */
    async getQuote(id) {
        const response = await apiFetch(`/quotes/${id}`, {
            method: 'GET',
        });
        return response.data;
    },
    /**
     * Approve a quote
     */
    async approveQuote(id, notes) {
        const response = await apiFetch(`/quotes/${id}/approve`, {
            method: 'POST',
            body: JSON.stringify({ notes, status: 'ACCEPTED' }),
        });
        return response.data;
    },
    /**
     * Reject a quote
     */
    async rejectQuote(id, reason) {
        const response = await apiFetch(`/quotes/${id}/reject`, {
            method: 'POST',
            body: JSON.stringify({ reason, status: 'REJECTED' }),
        });
        return response.data;
    },
    /**
     * Convert quote to shipment
     */
    async convertToShipment(quoteId) {
        const response = await apiFetch(`/quotes/${quoteId}/convert-to-shipment`, { method: 'POST' });
        return response.data;
    },
    /**
     * Update quote
     */
    async updateQuote(id, data) {
        const response = await apiFetch(`/quotes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
        return response.data;
    },
    /**
     * Delete quote
     */
    async deleteQuote(id) {
        await apiFetch(`/quotes/${id}`, {
            method: 'DELETE',
        });
    },
    /**
     * Get pending quotes count
     */
    async getPendingCount() {
        const response = await apiFetch(`/quotes/pending/count`, { method: 'GET' });
        return response.data.count;
    },
};
