import { useQuery } from '@tanstack/react-query';
import apiClient from '../services/apiClient';

export interface InvoiceItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export interface Invoice {
    id: string;
    invoiceNumber: string | null;
    shipmentId: string;
    amount: number;
    currency: string;
    status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
    dueDate: string;
    paidAt: string | null;
    items: InvoiceItem[];
    createdAt: string;
    shipment?: {
        trackingNumber: string;
        origin: string;
        destination: string;
        status: string;
    };
}

export interface InvoicesResponse {
    data: Invoice[];
    total: number;
    page: number;
    limit: number;
    pages: number;
}

export const useGetInvoices = (page: number = 1, limit: number = 10, status?: string) => {
    return useQuery({
        queryKey: ['invoices', page, limit, status],
        queryFn: async () => {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString(),
                ...(status && { status }),
            });
            const { data } = await apiClient.get<InvoicesResponse>(`/invoices?${params}`);
            return data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

export const useGetInvoice = (id: string) => {
    return useQuery({
        queryKey: ['invoice', id],
        queryFn: async () => {
            const { data } = await apiClient.get<Invoice>(`/invoices/${id}`);
            return data;
        },
        enabled: !!id,
        staleTime: 5 * 60 * 1000,
    });
};
