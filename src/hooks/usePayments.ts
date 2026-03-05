import { useQuery, useMutation } from '@tanstack/react-query';
import apiClient from '../services/apiClient';

export interface PaymentIntentResponse {
    id: string;
    clientSecret: string;
    amount: number;
    currency: string;
    status: string;
}

export interface CheckoutSessionResponse {
    id: string;
    url: string;
}

export interface InitiateMoMoResponse {
    id: string;
    status: string;
    metadata?: any;
}

export const useGetStripePublicKey = () => {
    return useQuery({
        queryKey: ['payments', 'stripe-key'],
        queryFn: async () => {
            const { data } = await apiClient.get<{ publicKey: string }>('/payments/stripe/key');
            return data.publicKey;
        },
        staleTime: Infinity,
    });
};

export const useCreatePaymentIntent = () => {
    return useMutation({
        mutationFn: async (payload: { invoiceId: string; amount: number; currency: string }) => {
            const { data } = await apiClient.post<PaymentIntentResponse>('/payments/payment-intent', payload);
            return data;
        },
    });
};

export const useCreateCheckoutSession = () => {
    return useMutation({
        mutationFn: async (payload: {
            invoiceId: string;
            amount: number;
            currency: string;
            customerEmail: string;
            successUrl: string;
            cancelUrl: string;
        }) => {
            const { data } = await apiClient.post<CheckoutSessionResponse>('/payments/checkout-session', payload);
            return data;
        },
    });
};

export const useInitiateMomo = () => {
    return useMutation({
        mutationFn: async (payload: {
            invoiceId: string;
            amount: number;
            phoneNumber: string;
            currency?: string;
        }) => {
            const { data } = await apiClient.post<InitiateMoMoResponse>('/payments/momo/initiate', payload);
            return data;
        },
    });
};

export const useGetMomoStatus = (referenceId: string) => {
    return useQuery({
        queryKey: ['payments', 'momo-status', referenceId],
        queryFn: async () => {
            const { data } = await apiClient.get<any>(`/payments/momo/status/${referenceId}`);
            return data;
        },
        enabled: !!referenceId,
        refetchInterval: (query) => {
            const status = query.state.data?.status;
            return status === 'SUCCESSFUL' || status === 'FAILED' ? false : 3000;
        },
    });
};
