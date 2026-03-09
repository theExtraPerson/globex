/**
 * Analytics API Service
 * Handles analytics and metrics data
 */

import { paymentService } from './paymentService';
import { quoteService } from './quoteService';
import { shipmentService } from './shipmentService';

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
    const [shipments, quotes, paymentStats] = await Promise.all([
      shipmentService.getShipments({ page: 1, limit: 100 }),
      quoteService.getQuotes({ page: 1, limit: 100 }),
      paymentService.getStats(),
    ]);

    return {
      totalRevenue: paymentStats.totalRevenue,
      totalShipments: shipments.total,
      pendingQuotes: quotes.data.filter((quote) => quote.status === 'PENDING').length,
      onTimeRate: 0,
      monthlyTrend: [],
    };
  },

  /**
   * Get delivery performance by type
   */
  async getDeliveryPerformance(filters?: AnalyticsFilters): Promise<DeliveryPerformance[]> {
    const shipments = await shipmentService.getShipments({ page: 1, limit: 100 });

    const grouped = shipments.data.reduce<Record<string, { onTime: number; late: number }>>(
      (acc, shipment) => {
        if (!acc[shipment.type]) {
          acc[shipment.type] = { onTime: 0, late: 0 };
        }
        if (shipment.status === 'DELIVERED') {
          acc[shipment.type].onTime += 1;
        } else {
          acc[shipment.type].late += 1;
        }
        return acc;
      },
      {}
    );

    return Object.entries(grouped).map(([type, values]) => ({
      type,
      onTime: values.onTime,
      late: values.late,
    }));
  },

  /**
   * Get top routes metrics
   */
  async getTopRoutes(limit: number = 5): Promise<RouteMetrics[]> {
    const shipments = await shipmentService.getShipments({ page: 1, limit: 200 });
    const grouped = shipments.data.reduce<Record<string, RouteMetrics>>((acc, shipment) => {
      const route = `${shipment.origin} -> ${shipment.destination}`;
      if (!acc[route]) {
        acc[route] = { route, shipments: 0, revenue: 0, onTime: 0 };
      }

      acc[route].shipments += 1;
      acc[route].revenue += shipment.cadPrice || 0;
      if (shipment.status === 'DELIVERED') {
        acc[route].onTime += 1;
      }
      return acc;
    }, {});

    return Object.values(grouped)
      .sort((a, b) => b.shipments - a.shipments)
      .slice(0, limit);
  },

  /**
   * Get shipments by country
   */
  async getCountryMetrics(): Promise<CountryMetrics[]> {
    const shipments = await shipmentService.getShipments({ page: 1, limit: 200 });
    const counts = shipments.data.reduce<Record<string, number>>((acc, shipment) => {
      const country = shipment.destination.split(',').pop()?.trim() || 'Unknown';
      acc[country] = (acc[country] || 0) + 1;
      return acc;
    }, {});

    const total = shipments.data.length || 1;
    return Object.entries(counts).map(([country, count]) => ({
      country,
      shipments: count,
      percentage: Math.round((count / total) * 100),
    }));
  },

  /**
   * Get revenue trend data
   */
  async getRevenueTrend(months: number = 6): Promise<Array<{
    month: string;
    revenue: number;
  }>> {
    const now = new Date();
    const stats = await paymentService.getStats();
    const monthlyRevenue = months > 0 ? stats.totalRevenue / months : 0;

    return Array.from({ length: months }).map((_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1);
      return {
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        revenue: Math.round(monthlyRevenue),
      };
    });
  },

  /**
   * Get shipment status distribution
   */
  async getStatusDistribution(): Promise<Array<{
    status: string;
    count: number;
    percentage: number;
  }>> {
    const shipments = await shipmentService.getShipments({ page: 1, limit: 200 });
    const counts = shipments.data.reduce<Record<string, number>>((acc, shipment) => {
      acc[shipment.status] = (acc[shipment.status] || 0) + 1;
      return acc;
    }, {});
    const total = shipments.data.length || 1;

    return Object.entries(counts).map(([status, count]) => ({
      status,
      count,
      percentage: Math.round((count / total) * 100),
    }));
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
    return [];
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
    const metrics = await this.getMetrics({
      startDate: options.startDate,
      endDate: options.endDate,
    });

    return new Blob([JSON.stringify({ options, metrics }, null, 2)], {
      type: options.format === 'json' ? 'application/json' : 'text/plain',
    });
  },
};
