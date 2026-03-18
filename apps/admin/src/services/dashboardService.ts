/**
 * Dashboard Analytics Service
 * Handles all dashboard metrics and real-time data fetching
 */

import { apiFetch } from './api';

export interface DashboardMetrics {
  totalShipments: number;
  activeShipments: number;
  deliveredShipments: number;
  revenue: {
    cad: number;
    ugx: number;
  };
  onTimeDeliveryRate: number;
  shipmentsByStatus: Array<{ status: string; count: number }>;
  shipmentsByType: Array<{ type: string; count: number }>;
  recentActivities: Array<{
    id: string;
    shipmentId: string;
    trackingNumber: string;
    eventType: string;
    location?: string;
    timestamp: string;
  }>;
}

export interface RevenueTrendData {
  date: string;
  cad: number;
}

export interface StatusBreakdownData {
  name: string;
  value: number;
}

export const dashboardService = {
  /**
   * Get dashboard metrics with optional country filtering
   */
  async getDashboardMetrics(countries?: string): Promise<DashboardMetrics> {
    const queryString = countries ? `?countries=${encodeURIComponent(countries)}` : '';
    return apiFetch<DashboardMetrics>(`/admin/dashboard/metrics${queryString}`, {
      method: 'GET',
    });
  },

  /**
   * Get revenue trend data (last 30 days)
   */
  async getRevenueTrend(): Promise<RevenueTrendData[]> {
    return apiFetch<RevenueTrendData[]>('/admin/analytics/revenue-trend', {
      method: 'GET',
    });
  },

  /**
   * Get shipment status breakdown
   */
  async getStatusBreakdown(): Promise<StatusBreakdownData[]> {
    return apiFetch<StatusBreakdownData[]>('/admin/analytics/status-breakdown', {
      method: 'GET',
    });
  },

  /**
   * Get recent shipment activities
   */
  async getRecentActivities(limit: number = 10): Promise<any[]> {
    // Backend doesn't have dedicated endpoint yet, extract from dashboard metrics
    const metrics = await this.getDashboardMetrics();
    return metrics.recentActivities.slice(0, limit);
  },
};
