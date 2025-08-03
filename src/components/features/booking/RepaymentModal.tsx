"use client";

import { useState, useEffect } from 'react';
import { X, CreditCard, AlertCircle, Film } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ordersApi } from '@/api/modules/orders';
import { usePaymentMethods } from '@/hooks/features/payment/usePaymentMethods';

interface RepaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  onSuccess: () => void;
}

interface PaymentMethod {
  id: number;
  name: string;
  type: string;
}

export default function RepaymentModal({ isOpen, onClose, order, onSuccess }: RepaymentModalProps) {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  // Use the payment methods hook
  const { data: paymentMethods = [], isLoading: loadingPaymentMethods } = usePaymentMethods();
  
  // Debug logging
  useEffect(() => {
    console.log('Payment methods from hook:', paymentMethods);
    console.log('Loading payment methods:', loadingPaymentMethods);
  }, [paymentMethods, loadingPaymentMethods]);

  // Fetch order details when modal opens
  useEffect(() => {
    if (isOpen && order?.id) {
      fetchOrderDetails();
    }
  }, [isOpen, order?.id]);

  // Set default payment method when payment methods are loaded
  useEffect(() => {
    if (paymentMethods.length > 0 && !selectedPaymentMethod) {
      setSelectedPaymentMethod(paymentMethods[0].id);
    }
  }, [paymentMethods, selectedPaymentMethod]);

  const fetchOrderDetails = async () => {
    if (!order?.id) return;
    
    setLoadingDetails(true);
    try {
      console.log('Fetching order details for ID:', order.id);
      const response = await ordersApi.getOrderById(order.id.toString());
      console.log('Order details response:', response);
      console.log('Order details structure:', {
        orderDetails: (response as any).orderDetails,
        seats: (response as any).orderDetails?.map((detail: any) => detail.seat),
        schedule_id: (response as any).schedule_id,
        total_prices: (response as any).total_prices
      });
      setOrderDetails(response);
    } catch (error) {
      console.error('Failed to fetch order details:', error);
      toast.error('Không thể tải thông tin đơn hàng');
      // Set fallback data
      setOrderDetails({
        schedule_id: order.schedule_id || order.schedule?.id,
        total_prices: order.total_prices || order.price.toString(),
        promotion_id: order.promotion_id || 1,
        customer_id: order.customer_id,
        orderDetails: [],
        orderExtras: []
      });
    } finally {
      setLoadingDetails(false);
    }
  };



  const handleRepayment = async () => {
    if (!selectedPaymentMethod || !order) {
      toast.error('Vui lòng chọn phương thức thanh toán');
      return;
    }

    setIsLoading(true);
    try {
                   // Debug schedule_id sources
      console.log('=== SCHEDULE ID DEBUG ===');
      console.log('orderDetails?.schedule_id:', orderDetails?.schedule_id);
      console.log('order.schedule_id:', order.schedule_id);
      console.log('order.schedule?.id:', order.schedule?.id);
      console.log('order object:', order);
      console.log('orderDetails object:', orderDetails);
      
      // Validate required fields
      const scheduleId = orderDetails?.schedule_id || order.schedule_id || order.schedule?.id;
      console.log('Final scheduleId:', scheduleId);
      
      if (!scheduleId) {
        console.error('Schedule ID not found in any source');
        toast.error('Thiếu thông tin lịch chiếu. Vui lòng thử lại.');
        return;
      }

      const orderData = {
        payment_method_id: parseInt(selectedPaymentMethod),
        total_prices: orderDetails?.total_prices || order.total_prices || order.price.toString(),
        promotion_id: orderDetails?.promotion_id || order.promotion_id || 1,
        schedule_id: parseInt(scheduleId.toString()),
        seats: orderDetails?.orderDetails?.map((detail: any) => ({
          id: detail.seat.id,
          audience_type: detail.ticketType.audience_type || 'adult'
        })) || order.seats || [{
          id: 'A1', // Fallback seat
          audience_type: 'adult'
        }],
        products: orderDetails?.orderExtras?.map((extra: any) => ({
          product_id: extra.product.id,
          quantity: extra.quantity
        })) || order.products || [],
        customer_id: orderDetails?.customer_id || order.customer_id,
      };

      console.log('Repayment order data:', orderData);
      console.log('Schedule ID type:', typeof orderData.schedule_id, 'Value:', orderData.schedule_id);

      // Validate order data before sending
      if (!orderData.schedule_id || isNaN(orderData.schedule_id)) {
        toast.error('Thông tin lịch chiếu không hợp lệ');
        return;
      }

      if (!orderData.payment_method_id || isNaN(orderData.payment_method_id)) {
        toast.error('Vui lòng chọn phương thức thanh toán');
        return;
      }

      if (!orderData.total_prices || parseFloat(orderData.total_prices) <= 0) {
        toast.error('Thông tin giá không hợp lệ');
        return;
      }

      const response = await ordersApi.userProcessOrderPayment(order.id, orderData);

      if (response.payUrl) {
        // Redirect to payment gateway
        window.location.href = response.payUrl;
      } else {
        toast.success('Thanh toán thành công!');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Repayment failed:', error);
      toast.error('Thanh toán thất bại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg mx-auto max-h-[95vh] overflow-y-auto">
        <div className="sticky top-0 bg-white rounded-t-3xl px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Thanh toán lại</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-all duration-200 hover:scale-110"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        {loadingDetails ? (
          <div className="flex items-center justify-center py-12">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-12 h-12 border-4 border-red-100 border-t-red-500 rounded-full animate-spin animation-delay-150"></div>
            </div>
            <span className="ml-4 text-gray-600 font-medium">Đang tải thông tin...</span>
          </div>
        ) : (
          <>
            {/* Order Details */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 mb-6 border border-gray-200">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Film className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Thông tin đơn hàng</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Phim:</span>
                  <span className="font-semibold text-gray-900">{order?.movieName || 'Unknown'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Ngày:</span>
                  <span className="font-semibold text-gray-900">{order?.date}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">Giờ:</span>
                  <span className="font-semibold text-gray-900">{order?.startTime} - {order?.endTime}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600 font-medium">Tổng tiền:</span>
                  <span className="text-2xl font-bold text-red-600">${order?.price}</span>
                </div>
                                 {orderDetails && (
                   <>
                     <div className="flex justify-between items-center py-2 border-b border-gray-100">
                       <span className="text-gray-600 font-medium">Ghế:</span>
                       <span className="font-semibold text-gray-900">
                         {orderDetails?.orderDetails?.map((detail: any) => 
                           `${detail.seat.seat_row}${detail.seat.seat_column}`
                         ).join(', ') || 'N/A'}
                       </span>
                     </div>
                     {orderDetails.orderExtras && orderDetails.orderExtras.length > 0 && (
                       <div className="flex justify-between items-center py-2">
                         <span className="text-gray-600 font-medium">Đồ ăn:</span>
                         <span className="font-semibold text-gray-900">
                           {orderDetails.orderExtras.map((extra: any) => 
                             `${extra.product.name} (x${extra.quantity})`
                           ).join(', ')}
                         </span>
                       </div>
                     )}
                     {/* Debug info */}
                     <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                       <div className="font-semibold text-yellow-800 text-xs">Debug Info:</div>
                       <div className="text-xs text-yellow-700">orderDetails length: {orderDetails?.orderDetails?.length || 0}</div>
                       <div className="text-xs text-yellow-700">First seat: {JSON.stringify(orderDetails?.orderDetails?.[0]?.seat)}</div>
                       <div className="text-xs text-yellow-700">Payment methods: {paymentMethods.length}</div>
                       <div className="text-xs text-yellow-700">Loading payment methods: {loadingPaymentMethods ? 'true' : 'false'}</div>
                       <div className="text-xs text-yellow-700">Selected method: {selectedPaymentMethod}</div>
                     </div>
                   </>
                 )}
              </div>
            </div>

            {/* Payment Methods */}
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Chọn phương thức thanh toán</h3>
              </div>
              <div className="space-y-3">
                {loadingPaymentMethods ? (
                  <div className="p-6 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50">
                    <div className="flex items-center justify-center space-x-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
                      <span className="text-gray-600 font-medium">Đang tải phương thức thanh toán...</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-2 text-center">Đang fetch từ API...</div>
                  </div>
                ) : paymentMethods.length > 0 ? (
                  paymentMethods.map((method) => (
                    <label
                      key={method.id}
                      className="flex items-center p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-green-300 hover:bg-green-50 transition-all duration-200 group"
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={selectedPaymentMethod === method.id}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                        className="mr-4 w-5 h-5 text-green-600 focus:ring-green-500"
                      />
                      <CreditCard className="w-6 h-6 mr-3 text-gray-500 group-hover:text-green-600" />
                      <span className="font-semibold text-gray-900 group-hover:text-green-700">{method.name}</span>
                    </label>
                  ))
                ) : (
                  <div className="p-6 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50">
                    <div className="text-center">
                      <div className="text-gray-500 font-medium mb-2">Không có phương thức thanh toán</div>
                      <div className="text-xs text-gray-400">Payment methods count: {paymentMethods.length}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Warning */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-300 rounded-2xl p-4 mb-6">
              <div className="flex items-start">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                </div>
                <div className="text-sm text-yellow-800">
                  <p className="font-bold mb-1">Lưu ý quan trọng:</p>
                  <p>Đơn hàng này đang ở trạng thái "pending". Việc thanh toán lại sẽ tạo một đơn hàng mới với thông tin tương tự.</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-semibold"
              >
                Hủy
              </button>
              <button
                onClick={handleRepayment}
                disabled={isLoading || !selectedPaymentMethod}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    <span>Đang xử lý...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <CreditCard className="w-5 h-5 mr-2" />
                    <span>Thanh toán</span>
                  </div>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
} 