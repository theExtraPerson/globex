/**
 * Shipments API Service
 * Handles all shipment-related API calls
 */

import { apiFetch, PaginatedResponse } from './api';
import { AdminShipment, ShipmentStatus } from '../types/admin';

export interface ShipmentFilters {
  status?: ShipmentStatus;
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  country?: string;
}

interface ShipmentListApiResponse {
  data: BackendShipment[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface BackendShipment {
  id: string;
  userId: string;
  trackingNumber: string;
  recipientName?: string | null;
  origin: string;
  destination: string;
  weight: number;
  type: AdminShipment['type'];
  status: ShipmentStatus;
  cadPrice?: number;
  ugxPrice?: number;
  estimatedDelivery: string;
  actualDelivery?: string;
  createdAt: string;
}

const toAdminShipment = (shipment: BackendShipment): AdminShipment => ({
  id: shipment.id,
  trackingNumber: shipment.trackingNumber,
  customerId: shipment.userId,
  customerName: shipment.recipientName || 'N/A',
  customerEmail: '',
  origin: shipment.origin,
  destination: shipment.destination,
  weight: shipment.weight,
  type: shipment.type,
  status: shipment.status,
  createdAt: new Date(shipment.createdAt),
  estimatedDelivery: new Date(shipment.estimatedDelivery),
  actualDelivery: shipment.actualDelivery ? new Date(shipment.actualDelivery) : undefined,
  cadPrice: shipment.cadPrice,
  ugxPrice: shipment.ugxPrice,
});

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
    const response = await apiFetch<ShipmentListApiResponse>(
      `/shipments${queryString}`,
      { method: 'GET' }
    );

    return {
      ...response,
      data: response.data.map(toAdminShipment),
    };
  },

  /**
   * Get single shipment by ID
   */
  async getShipment(id: string): Promise<AdminShipment> {
    const response = await apiFetch<BackendShipment>(`/shipments/${id}`, {
      method: 'GET',
    });
    return toAdminShipment(response);
  },

  /**
   * Get shipment by tracking number
   */
  async getShipmentByTracking(trackingNumber: string): Promise<AdminShipment> {
    const response = await apiFetch<BackendShipment>(
      `/shipments/tracking/${trackingNumber}`,
      { method: 'GET' }
    );
    return toAdminShipment(response);
  },

  /**
   * Update shipment details
   */
  async updateShipment(id: string, data: Partial<AdminShipment>): Promise<AdminShipment> {
    const response = await apiFetch<BackendShipment>(`/shipments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    return toAdminShipment(response);
  },

  /**
   * Update shipment status
   */
  async updateShipmentStatus(id: string, status: ShipmentStatus, notes?: string): Promise<AdminShipment> {
    const response = await apiFetch<BackendShipment>(`/shipments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    });
    return toAdminShipment(response);
  },

  /**
   * Bulk update shipment status
   */
  async bulkUpdateStatus(shipmentIds: string[], status: ShipmentStatus): Promise<{ updated: number }> {
    let updated = 0;
    for (const shipmentId of shipmentIds) {
      await this.updateShipmentStatus(shipmentId, status);
      updated += 1;
    }
    return { updated };
  },

  /**
   * Delete shipment
   */
  async deleteShipment(id: string): Promise<void> {
    await apiFetch<void>(`/shipments/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Export shipments as CSV
   */
  async exportShipments(filters?: ShipmentFilters): Promise<Blob> {
    // Backend currently has no /shipments/export endpoint. Export current list client-side as JSON.
    const shipments = await this.getShipments(filters);
    const blob = new Blob([JSON.stringify(shipments.data, null, 2)], {
      type: 'application/json',
    });
    return blob;
  },
};
