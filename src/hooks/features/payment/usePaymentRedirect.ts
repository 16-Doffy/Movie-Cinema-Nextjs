import { useMutation } from '@tanstack/react-query';
import { ordersApi } from '@/api/modules/orders';

export function usePaymentRedirect() {
  return useMutation({
    mutationFn: async (data: { payment_method_id: number; [key: string]: any }) => {
      const res = await ordersApi.createPaymentLink(data);
      if (res.paymentUrl) {
        window.location.href = res.paymentUrl;
      }
      return res;
    }
  });
} 