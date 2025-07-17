import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  paymentMethodsApi,
  PaymentMethodEntity,
  CreatePaymentMethodDto,
  UpdatePaymentMethodDto,
} from "@/api/modules/payment-methods";

export const usePaymentMethods = () => {
  const queryClient = useQueryClient();

  // Get all payment methods
  const {
    data: paymentMethods,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["paymentMethods"],
    queryFn: paymentMethodsApi.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Get payment method by ID (separate hook)
  const usePaymentMethodById = (id: number) => {
    return useQuery({
      queryKey: ["paymentMethod", id],
      queryFn: () => paymentMethodsApi.getById(id),
      enabled: !!id,
    });
  };

  // Create payment method mutation
  const createMutation = useMutation({
    mutationFn: (data: CreatePaymentMethodDto) => paymentMethodsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
    },
  });

  // Update payment method mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePaymentMethodDto }) =>
      paymentMethodsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
    },
  });

  // Soft delete payment method mutation
  const softDeleteMutation = useMutation({
    mutationFn: (id: number) => paymentMethodsApi.softDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
    },
  });

  // Restore payment method mutation
  const restoreMutation = useMutation({
    mutationFn: (id: number) => paymentMethodsApi.restore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
    },
  });

  // Hard delete payment method mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => paymentMethodsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["paymentMethods"] });
    },
  });

  return {
    // Data
    paymentMethods: paymentMethods || [],
    isLoading,
    error,

    // Queries
    usePaymentMethodById,

    // Actions
    create: createMutation.mutate,
    update: updateMutation.mutate,
    softDelete: softDeleteMutation.mutate,
    restore: restoreMutation.mutate,
    delete: deleteMutation.mutate,
    refetch,

    // Mutation states
    mutations: {
      create: createMutation,
      update: updateMutation,
      softDelete: softDeleteMutation,
      restore: restoreMutation,
      delete: deleteMutation,
    },
  };
};

export default usePaymentMethods; 