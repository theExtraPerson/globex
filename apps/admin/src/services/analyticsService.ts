/**
 * Analytics API Service
 * Handles analytics and metrics data
 */

import { apiFetch, ApiResponse } from './api';

export interface MetricsData {
  totalRevenue: number;
  totalShipments: number;
  pendingQuotes: number;
  onTimeRate: number;
  monthlyTrend: Array<{
    month: string;
    revenue: number;
    shipments: number;
    quotes: number;
  }>;
}

export interface DeliveryPerformance {
  type: string;
  onTime: number;
  late: number;
}

export interface RouteMetrics {
  route: string;
  shipments: number;
  revenue: number;
  onTime: number;
}

export interface CountryMetrics {
  country: string;
  shipments: number;
  percentage: number;
}

export interface AnalyticsFilters {
  startDate?: string;
  endDate?: string;
  country?: string;
  status?: string;
}

export const analyticsService = {
  /**
   * Get overall metrics/KPIs
   */
  async getMetrics(filters?: AnalyticsFilters): Promise<MetricsData> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.country) params.append('country', filters.country);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<ApiResponse<MetricsData>>(
      `/analytics/metrics${queryString}`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get delivery performance by type
   */
  async getDeliveryPerformance(filters?: AnalyticsFilters): Promise<DeliveryPerformance[]> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<ApiResponse<DeliveryPerformance[]>>(
      `/analytics/delivery-performance${queryString}`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get top routes metrics
   */
  async getTopRoutes(limit: number = 5): Promise<RouteMetrics[]> {
    const response = await apiFetch<ApiResponse<RouteMetrics[]>>(
      `/analytics/top-routes?limit=${limit}`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get shipments by country
   */
  async getCountryMetrics(): Promise<CountryMetrics[]> {
    const response = await apiFetch<ApiResponse<CountryMetrics[]>>(
      `/analytics/by-country`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get revenue trend data
   */
  async getRevenueTrend(months: number = 6): Promise<Array<{
    month: string;
    revenue: number;
  }>> {
    const response = await apiFetch<ApiResponse<Array<{
      month: string;
      revenue: number;
    }>>>(
      `/analytics/revenue-trend?months=${months}`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get shipment status distribution
   */
  async getStatusDistribution(): Promise<Array<{
    status: string;
    count: number;
    percentage: number;
  }>> {
    const response = await apiFetch<ApiResponse<Array<{
      status: string;
      count: number;
      percentage: number;
    }>>>(
      `/analytics/status-distribution`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get customer insights
   */
  async getCustomerInsights(): Promise<Array<{
    segment: string;
    count: number;
    avgValue: number;
    trend: number;
  }>> {
    const response = await apiFetch<ApiResponse<Array<{
      segment: string;
      count: number;
      avgValue: number;
      trend: number;
    }>>>(
      `/analytics/customer-insights`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Generate custom report
   */
  async generateReport(options: {
    type: 'revenue' | 'shipments' | 'performance';
    startDate: string;
    endDate: string;
    format: 'pdf' | 'csv' | 'json';
  }): Promise<Blob> {
    const params = new URLSearchParams();
    params.append('type', options.type);
    params.append('startDate', options.startDate);
    params.append('endDate', options.endDate);
    params.append('format', options.format);

    const token = sessionStorage.getItem('admin_token');
    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'}/analytics/report?${params.toString()}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Report generation failed');
    }

    return response.blob();
  },
};
