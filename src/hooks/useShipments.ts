import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../services/apiClient';
import { useNavigate } from 'react-router-dom';

export interface ShipmentResponse {
  id: string;
  trackingNumber: string;
  status: string;
  estimatedDelivery: string;
  cadPrice: number;
  ugxPrice: number;
  recipientName: string;
  origin: string;
  destination: string;
  createdAt: string;
}

export interface ShipmentDetails extends ShipmentResponse {
  userId: string;
  recipientAddress: string;
  recipientPhone: string;
  weight: number;
  dimensions: string;
  description?: string;
  type: string;
  actualDelivery?: string;
  pickupLocation?: string;
  pickupDate?: string;
  specialInstructions?: string;
  events: Array<{
    id: string;
    status: string;
    location?: string;
    notes?: string;
    timestamp: string;
  }>;
  updatedAt: string;
}

export const useCreateShipment = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.post('/shipments', data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate shipments list
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
    },
  });
};

export const useGetShipment = (id: string) => {
  return useQuery({
    queryKey: ['shipment', id],
    queryFn: async () => {
      const response = await apiClient.get(`/shipments/${id}`);
      return response.data as ShipmentDetails;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useGetShipments = (page: number = 1, limit: number = 10, status?: string) => {
  return useQuery({
    queryKey: ['shipments', page, limit, status],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(status && { status }),
      });
      const response = await apiClient.get(`/shipments?${params}`);
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useUpdateShipment = (shipmentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.patch(`/shipments/${shipmentId}`, data);
      return response.data;
    },
    onSuccess: (data) => {
      // Update cache for specific shipment
      queryClient.setQueryData(['shipment', shipmentId], data);
      // Invalidate list cache
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
    },
  });
};

export const useCancelShipment = (shipmentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.delete(`/shipments/${shipmentId}`);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate caches
      queryClient.invalidateQueries({ queryKey: ['shipment', shipmentId] });
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
    },
  });
};

export const useTrackShipment = (trackingNumber: string) => {
  return useQuery({
    queryKey: ['tracking', trackingNumber],
    queryFn: async () => {
      const response = await apiClient.get(`/shipments/tracking/${trackingNumber}`);
      return response.data as ShipmentDetails;
    },
    enabled: !!trackingNumber,
  });
};

export const useUpdateShipmentStatus = (shipmentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.patch(`/shipments/${shipmentId}/status`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipment', shipmentId] });
      queryClient.invalidateQueries({ queryKey: ['tracking'] });
    },
  });
};

export const useGetShipmentEvents = (shipmentId: string) => {
  return useQuery({
    queryKey: ['shipment-events', shipmentId],
    queryFn: async () => {
      const response = await apiClient.get(`/shipments/${shipmentId}/events`);
      return response.data;
    },
    enabled: !!shipmentId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useGetValidNextStatuses = (shipmentId: string) => {
  return useQuery({
    queryKey: ['next-statuses', shipmentId],
    queryFn: async () => {
      const response = await apiClient.get(`/shipments/${shipmentId}/next-statuses`);
      return response.data.validStatuses;
    },
    enabled: !!shipmentId,
  });
};
