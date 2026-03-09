import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from '../services/apiClient';
import { useAuthStore } from '../stores/authStore';

// ============ Authentication Hooks ============

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  phone?: string;
  company?: string;
}

interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export function useLogin() {
  const { login: setAuth, setLoading } = useAuthStore();

  return useMutation({
    mutationFn: async (creds: LoginPayload) => {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', creds);
      return data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.access_token, data.refresh_token || null);
      setLoading(false);
    },
    onError: () => {
      setLoading(false);
    },
  });
}

export function useRegister() {
  const { login: setAuth, setLoading } = useAuthStore();

  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
      return data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.access_token, data.refresh_token || null);
      setLoading(false);
    },
    onError: () => {
      setLoading(false);
    },
  });
}

export function useLogout() {
  const logout = useAuthStore((state) => state.logout);

  return useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout');
    },
    onSuccess: () => {
      logout();
    },
  });
}

export function useCurrentUser() {
  return useAuthStore((state) => state.user);
}

export function useIsAuthenticated() {
  return useAuthStore((state) => state.isAuthenticated);
}

// ============ Shipment Hooks ============

export interface Shipment {
  id: string;
  userId: string;
  origin: string;
  destination: string;
  status: 'pending' | 'in_transit' | 'customs_clearance' | 'out_for_delivery' | 'delivered' | 'cancelled';
  estimatedDelivery: string;
  actualDelivery?: string;
  type: 'sea_freight' | 'air_freight' | 'road_transport';
  weight: number;
  dimensions: string;
  description?: string;
  cadPrice: number;
  ugxPrice: number;
  trackingNumber: string;
  createdAt: string;
  updatedAt: string;
}

export function useShipments(userId?: string) {
  return useQuery({
    queryKey: ['shipments', userId],
    queryFn: async () => {
      const { data } = await apiClient.get<Shipment[]>('/shipments', {
        params: userId ? { userId } : {},
      });
      return data;
    },
    staleTime: 30000, // 30 seconds
  });
}

export function useShipment(id: string) {
  return useQuery({
    queryKey: ['shipments', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Shipment>(`/shipments/${id}`);
      return data;
    },
    enabled: !!id,
    staleTime: 30000,
  });
}

export function useTrackingData(trackingNumber: string) {
  return useQuery({
    queryKey: ['tracking', trackingNumber],
    queryFn: async () => {
      const { data } = await apiClient.get<Shipment>(`/shipments/tracking/${trackingNumber}`);
      return data;
    },
    enabled: !!trackingNumber,
    staleTime: 30000,
  });
}

export function useCreateShipment() {
  return useMutation({
    mutationFn: async (shipment: Partial<Shipment>) => {
      const { data } = await apiClient.post<Shipment>('/shipments', shipment);
      return data;
    },
  });
}

// ============ Quote Hooks ============

export interface Quote {
  id: string;
  userId?: string;
  origin: string;
  destination: string;
  weight: number;
  dimensions: string;
  description?: string;
  cadPrice: number;
  ugxPrice: number;
  status: 'pending' | 'accepted' | 'converted' | 'expired';
  validUntil: string;
  createdAt: string;
}

export function useQuotes(userId?: string) {
  return useQuery({
    queryKey: ['quotes', userId],
    queryFn: async () => {
      const { data } = await apiClient.get<Quote[]>('/quotes', {
        params: userId ? { userId } : {},
      });
      return data;
    },
    staleTime: 30000,
  });
}

export function useCreateQuote() {
  return useMutation({
    mutationFn: async (quote: Partial<Quote>) => {
      const { data } = await apiClient.post<Quote>('/quotes', quote);
      return data;
    },
  });
}

export function useConvertQuote() {
  return useMutation({
    mutationFn: async (quoteId: string) => {
      const { data } = await apiClient.post(`/quotes/${quoteId}/convert`, {});
      return data;
    },
  });
}

// ============ Invoice Hooks ============

export interface Invoice {
  id: string;
  userId: string;
  shipmentId: string;
  amount: number;
  currency: 'CAD' | 'UGX';
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  dueDate: string;
  paidAt?: string;
  createdAt: string;
}

export function useInvoices(userId?: string) {
  return useQuery({
    queryKey: ['invoices', userId],
    queryFn: async () => {
      const { data } = await apiClient.get<Invoice[]>('/invoices', {
        params: userId ? { userId } : {},
      });
      return data;
    },
    staleTime: 60000, // 1 minute
  });
}

export function useInvoice(id: string) {
  return useQuery({
    queryKey: ['invoices', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Invoice>(`/invoices/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

// ============ Notification Hooks ============

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  read: boolean;
  createdAt: string;
  relatedId?: string;
  relatedType?: 'shipment' | 'quote' | 'invoice';
}

export function useNotifications(userId?: string) {
  return useQuery({
    queryKey: ['notifications', userId],
    queryFn: async () => {
      const { data } = await apiClient.get<Notification[]>('/notifications', {
        params: userId ? { userId } : {},
      });
      return data;
    },
    staleTime: 10000, // 10 seconds for notifications
  });
}
