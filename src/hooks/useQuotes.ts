import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../services/apiClient';

export interface Quote {
  id: string;
  userId?: string;
  origin: string;
  destination: string;
  weight: number;
  dimensions?: string;
  description?: string;
  type: string;
  declaredValue?: number;
  cadPrice: number;
  ugxPrice: number;
  status: string;
  validUntil: Date;
  createdAt: Date;
  updatedAt: Date;
  breakdown?: {
    baseCharge: number;
    fuelSurcharge: number;
    insurance: number;
    total: number;
  };
}

export interface CreateQuoteInput {
  origin: string;
  destination: string;
  weight: number;
  dimensions?: string;
  description?: string;
  type?: string;
  declaredValue?: number;
}

export function useCreateQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateQuoteInput) => {
      const response = await apiClient.post<Quote>('/quotes', data);
      return response.data;
    },
    onSuccess: (newQuote) => {
      // Invalidate quotes list to refetch
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      // Optionally set it in cache
      queryClient.setQueryData(['quote', newQuote.id], newQuote);
    },
  });
}

export function useGetQuote(id: string) {
  return useQuery({
    queryKey: ['quote', id],
    queryFn: async () => {
      const response = await apiClient.get<Quote>(`/quotes/${id}`);
      return response.data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useGetQuotes(page: number = 1, limit: number = 10) {
  return useQuery({
    queryKey: ['quotes', page, limit],
    queryFn: async () => {
      const response = await apiClient.get<{
        data: Quote[];
        total: number;
        page: number;
        limit: number;
      }>('/quotes', {
        params: { page, limit },
      });
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUpdateQuote(quoteId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<CreateQuoteInput>) => {
      const response = await apiClient.patch<Quote>(`/quotes/${quoteId}`, data);
      return response.data;
    },
    onSuccess: (updatedQuote) => {
      queryClient.setQueryData(['quote', quoteId], updatedQuote);
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    },
  });
}

export function useDeleteQuote(quoteId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await apiClient.delete(`/quotes/${quoteId}`);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['quote', quoteId] });
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
    },
  });
}

export function useConvertQuoteToShipment(quoteId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.post<{
        shipmentId: string;
        trackingNumber: string;
      }>(`/quotes/${quoteId}/convert`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes'] });
      queryClient.removeQueries({ queryKey: ['quote', quoteId] });
    },
  });
}
