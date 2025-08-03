import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/api/modules/orders';

export function usePaymentMethods() {
  return useQuery({
    queryKey: ['payment-methods'],
    queryFn: ordersApi.getPaymentMethods
  });
}

// Hook for user payment methods (excludes cash payment)
export function useUserPaymentMethods() {
  return useQuery({
    queryKey: ['user-payment-methods'],
    queryFn: ordersApi.getUserPaymentMethods
  });
} 