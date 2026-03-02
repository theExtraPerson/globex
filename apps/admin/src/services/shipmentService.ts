/**
 * Shipments API Service
 * Handles all shipment-related API calls
 */

import { apiFetch, ApiResponse, PaginatedResponse, buildQueryString } from './api';
import { AdminShipment, ShipmentStatus } from '../types/admin';

export interface ShipmentFilters {
  status?: ShipmentStatus;
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  country?: string;
}

export const shipmentService = {
  /**
   * Get all shipments with optional filtering
   */
  async getShipments(filters?: ShipmentFilters): Promise<PaginatedResponse<AdminShipment>> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.country) params.append('country', filters.country);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const response = await apiFetch<ApiResponse<PaginatedResponse<AdminShipment>>>(
      `/shipments${queryString}`,
      { method: 'GET' }
    );

    return response.data;
  },

  /**
   * Get single shipment by ID
   */
  async getShipment(id: string): Promise<AdminShipment> {
    const response = await apiFetch<ApiResponse<AdminShipment>>(`/shipments/${id}`, {
      method: 'GET',
    });
    return response.data;
  },

  /**
   * Get shipment by tracking number
   */
  async getShipmentByTracking(trackingNumber: string): Promise<AdminShipment> {
    const response = await apiFetch<ApiResponse<AdminShipment>>(
      `/shipments/tracking/${trackingNumber}`,
      { method: 'GET' }
    );
    return response.data;
  },

  /**
   * Update shipment details
   */
  async updateShipment(id: string, data: Partial<AdminShipment>): Promise<AdminShipment> {
    const response = await apiFetch<ApiResponse<AdminShipment>>(`/shipments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * Update shipment status
   */
  async updateShipmentStatus(id: string, status: ShipmentStatus, notes?: string): Promise<AdminShipment> {
    const response = await apiFetch<ApiResponse<AdminShipment>>(`/shipments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    });
    return response.data;
  },

  /**
   * Bulk update shipment status
   */
  async bulkUpdateStatus(shipmentIds: string[], status: ShipmentStatus): Promise<{ updated: number }> {
    const response = await apiFetch<ApiResponse<{ updated: number }>>(`/shipments/bulk/status`, {
      method: 'PATCH',
      body: JSON.stringify({ shipmentIds, status }),
    });
    return response.data;
  },

  /**
   * Delete shipment
   */
  async deleteShipment(id: string): Promise<void> {
    await apiFetch<ApiResponse<null>>(`/shipments/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Export shipments as CSV
   */
  async exportShipments(filters?: ShipmentFilters): Promise<Blob> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const token = sessionStorage.getItem('admin_token');
    
    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'}/shipments/export${queryString}`,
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
