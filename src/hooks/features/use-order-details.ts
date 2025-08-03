import { useState, useEffect } from 'react';
import { ordersApi } from '@/api/modules/orders';

export function useOrderDetails(orderId: number | null) {
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrderDetails = async () => {
    if (!orderId) return;

    setLoading(true);
    setError(null);
    
    try {
      const response = await ordersApi.getOrderById(orderId.toString());
      setOrderDetails(response);
    } catch (err) {
      console.error('Failed to fetch order details:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  return {
    orderDetails,
    loading,
    error,
    fetchOrderDetails
  };
} 