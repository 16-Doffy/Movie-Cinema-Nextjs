import { useQuery } from '@tanstack/react-query';
import { ordersApi } from 'src/api/modules/orders';

export function usePaymentMethods() {
  return useQuery({
    queryKey: ['payment-methods'],
    queryFn: ordersApi.getPaymentMethods
  });
} 