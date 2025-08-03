import { useState } from 'react';
import { ordersApi, CreateOrderDto } from '@/api/modules/orders';
import { toast } from 'react-hot-toast';

export function useRepayment() {
  const [loading, setLoading] = useState(false);

  const processRepayment = async (
    orderId: number,
    orderData: CreateOrderDto,
    onSuccess?: () => void,
    onError?: (error: string) => void
  ) => {
    setLoading(true);
    
    try {
      const response = await ordersApi.userProcessOrderPayment(orderId, orderData);
      
      if (response.payUrl) {
        // Redirect to payment gateway
        window.location.href = response.payUrl;
      } else {
        toast.success('Thanh toán thành công!');
        onSuccess?.();
      }
    } catch (error) {
      console.error('Repayment failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Thanh toán thất bại. Vui lòng thử lại.';
      toast.error(errorMessage);
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    processRepayment
  };
} 