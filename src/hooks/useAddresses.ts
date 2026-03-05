import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../services/apiClient';

export interface SavedAddress {
    id: string;
    label: string;
    address: string;
    city: string;
    country: string;
    phone: string | null;
    isDefault: boolean;
    createdAt: string;
}

export interface CreateAddressDto {
    label: string;
    address: string;
    city: string;
    country: string;
    phone?: string;
    isDefault?: boolean;
}

export interface UpdateAddressDto extends Partial<CreateAddressDto> { }

export const useGetAddresses = () => {
    return useQuery({
        queryKey: ['addresses'],
        queryFn: async () => {
            const { data } = await apiClient.get<SavedAddress[]>('/addresses');
            return data;
        },
    });
};

export const useCreateAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (address: CreateAddressDto) => {
            const { data } = await apiClient.post<SavedAddress>('/addresses', address);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};

export const useUpdateAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: UpdateAddressDto }) => {
            const { data: responseData } = await apiClient.patch<SavedAddress>(`/addresses/${id}`, data);
            return responseData;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};

export const useDeleteAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/addresses/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};

export const useSetDefaultAddress = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const { data } = await apiClient.patch<SavedAddress>(`/addresses/${id}/default`);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
    });
};
