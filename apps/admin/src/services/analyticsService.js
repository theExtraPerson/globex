/**
 * Analytics API Service
 * Handles analytics and metrics data
 */
import { apiFetch } from './api';
export const analyticsService = {
    /**
     * Get overall metrics/KPIs
     */
    async getMetrics(filters) {
        const params = new URLSearchParams();
        if (filters?.startDate)
            params.append('startDate', filters.startDate);
        if (filters?.endDate)
            params.append('endDate', filters.endDate);
        if (filters?.country)
            params.append('country', filters.country);
        const queryString = params.toString() ? `?${params.toString()}` : '';
        const response = await apiFetch(`/analytics/metrics${queryString}`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get delivery performance by type
     */
    async getDeliveryPerformance(filters) {
        const params = new URLSearchParams();
        if (filters?.startDate)
            params.append('startDate', filters.startDate);
        if (filters?.endDate)
            params.append('endDate', filters.endDate);
        const queryString = params.toString() ? `?${params.toString()}` : '';
        const response = await apiFetch(`/analytics/delivery-performance${queryString}`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get top routes metrics
     */
    async getTopRoutes(limit = 5) {
        const response = await apiFetch(`/analytics/top-routes?limit=${limit}`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get shipments by country
     */
    async getCountryMetrics() {
        const response = await apiFetch(`/analytics/by-country`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get revenue trend data
     */
    async getRevenueTrend(months = 6) {
        const response = await apiFetch(`/analytics/revenue-trend?months=${months}`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get shipment status distribution
     */
    async getStatusDistribution() {
        const response = await apiFetch(`/analytics/status-distribution`, { method: 'GET' });
        return response.data;
    },
    /**
     * Get customer insights
     */
    async getCustomerInsights() {
        const response = await apiFetch(`/analytics/customer-insights`, { method: 'GET' });
        return response.data;
    },
    /**
     * Generate custom report
     */
    async generateReport(options) {
        const params = new URLSearchParams();
        params.append('type', options.type);
        params.append('startDate', options.startDate);
        params.append('endDate', options.endDate);
        params.append('format', options.format);
        const token = sessionStorage.getItem('admin_token');
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'}/analytics/report?${params.toString()}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        if (!response.ok) {
            throw new Error('Report generation failed');
        }
        return response.blob();
    },
};
