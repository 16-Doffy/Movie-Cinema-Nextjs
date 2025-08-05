"use client";

import { useState, useEffect } from 'react';
import { X, CreditCard, AlertCircle, Film } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ordersApi } from '@/api/modules/orders';
import { useUserPaymentMethods } from '@/hooks/features/payment/usePaymentMethods';

interface RepaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  onSuccess: () => void;
}

interface PaymentMethod {
  id: string;
  name: string;
  type: "cash" | "online";
}

export default function RepaymentModal({ isOpen, onClose, order, onSuccess }: RepaymentModalProps) {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  // Use the user payment methods hook (excludes cash payment)
  const { data: paymentMethods = [], isLoading: loadingPaymentMethods } = useUserPaymentMethods();
  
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
      toast.error('Unable to load order information');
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
      toast.error('Please select a payment method');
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
        toast.error('Missing showtime information. Please try again.');
        return;
      }

      // Validate payment method
      console.log('=== PAYMENT METHOD DEBUG ===');
      console.log('Selected payment method ID:', selectedPaymentMethod);
      console.log('Payment method type:', typeof selectedPaymentMethod);
      console.log('Available payment methods:', paymentMethods);
      
      const selectedMethod = paymentMethods.find(method => method.id === selectedPaymentMethod);
      console.log('Selected method details:', selectedMethod);
      
      if (!selectedMethod) {
        console.error('Invalid payment method selected');
        toast.error('Invalid payment method. Please try again.');
        return;
      }

      // Special test for MoMo payment method
      if (selectedMethod.name === 'MoMo') {
        console.log('=== MOMO PAYMENT TEST ===');
        console.log('Testing MoMo payment method...');
        
        // Test with different payment method IDs to see if it's a backend issue
        const testPaymentMethods = ['2', '6']; // MoMo and ZaloPay
        console.log('Available test payment methods:', testPaymentMethods);
      }

      // Prepare seats data according to backend requirements
      const seats = orderDetails?.orderDetails?.map((detail: any) => ({
        id: detail.seat.id,
        audience_type: detail.ticketType.audience_type || 'adult'
      })) || order.seats || [{
        id: 'A1', // Fallback seat
        audience_type: 'adult'
      }];

      // Prepare products data according to backend requirements
      const products = orderDetails?.orderExtras?.map((extra: any) => ({
        product_id: extra.product.id,
        quantity: extra.quantity
      })) || order.products || [];

      // Validate seats data structure
      console.log('=== SEATS VALIDATION ===');
      console.log('Original orderDetails.orderDetails:', orderDetails?.orderDetails);
      console.log('Processed seats:', seats);
      
      // Check if seats have correct structure
      const invalidSeats = seats.filter((seat: any) => !seat.id || !seat.audience_type);
      if (invalidSeats.length > 0) {
        console.error('Invalid seats found:', invalidSeats);
        toast.error('Invalid seat information. Please try again.');
        return;
      }

      // Validate products data structure
      console.log('=== PRODUCTS VALIDATION ===');
      console.log('Original orderDetails.orderExtras:', orderDetails?.orderExtras);
      console.log('Processed products:', products);
      
      // Check if products have correct structure
      const invalidProducts = products.filter((product: any) => !product.product_id || !product.quantity);
      if (invalidProducts.length > 0) {
        console.error('Invalid products found:', invalidProducts);
        toast.error('Invalid product information. Please try again.');
        return;
      }

      // Create order data according to CreateOrderDto interface
      const orderData = {
        payment_method_id: parseInt(selectedPaymentMethod), // Backend expects number
        total_prices: orderDetails?.total_prices || order.total_prices || order.price.toString(),
        promotion_id: orderDetails?.promotion_id || order.promotion_id || 1,
        schedule_id: parseInt(scheduleId.toString()),
        seats: seats,
        products: products,
        customer_id: orderDetails?.customer_id || order.customer_id,
      };

      console.log('=== ORDER DATA DEBUG ===');
      console.log('Repayment order data:', orderData);
      console.log('Schedule ID type:', typeof orderData.schedule_id, 'Value:', orderData.schedule_id);
      console.log('Payment method ID type:', typeof orderData.payment_method_id, 'Value:', orderData.payment_method_id);
      console.log('Total prices type:', typeof orderData.total_prices, 'Value:', orderData.total_prices);
      console.log('Seats data:', orderData.seats);
      console.log('Products data:', orderData.products);

      // Validate order data before sending
      if (!orderData.schedule_id || isNaN(orderData.schedule_id)) {
        toast.error('Invalid showtime information');
        return;
      }

      if (!orderData.payment_method_id || isNaN(orderData.payment_method_id)) {
        toast.error('Please select a payment method');
        return;
      }

      if (!orderData.total_prices || parseFloat(orderData.total_prices) <= 0) {
        toast.error('Invalid price information');
        return;
      }

      // Validate seats data
      if (!orderData.seats || orderData.seats.length === 0) {
        toast.error('No seats selected');
        return;
      }

      console.log('=== API CALL DEBUG ===');
      console.log('Calling userProcessOrderPayment with order ID:', order.id);
      console.log('Order data being sent:', JSON.stringify(orderData, null, 2));

      // Test case: Compare MoMo vs ZaloPay format
      if (selectedMethod.name === 'MoMo') {
        console.log('=== MOMO VS ZALOPAY COMPARISON ===');
        const zalopayOrderData = {
          ...orderData,
          payment_method_id: 6 // ZaloPay ID
        };
        console.log('MoMo order data:', JSON.stringify(orderData, null, 2));
        console.log('ZaloPay order data:', JSON.stringify(zalopayOrderData, null, 2));
        console.log('Difference:', {
          momo_payment_method_id: orderData.payment_method_id,
          zalopay_payment_method_id: zalopayOrderData.payment_method_id
        });
      }

      const response = await ordersApi.userProcessOrderPayment(order.id, orderData);

      console.log('=== API RESPONSE DEBUG ===');
      console.log('API response:', response);

      if (response.payUrl) {
        // Redirect to payment gateway
        console.log('Redirecting to payment URL:', response.payUrl);
        window.location.href = response.payUrl;
      } else {
        toast.success('Payment successful!');
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('=== REPAYMENT ERROR DEBUG ===');
      console.error('Repayment failed:', error);
      console.error('Error type:', typeof error);
      console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      
      // More specific error handling
      let errorMessage = 'Payment failed. Please try again.';
      if (error instanceof Error) {
        if (error.message.includes('400')) {
          errorMessage = 'Invalid payment data. Please check your order information.';
        } else if (error.message.includes('401')) {
          errorMessage = 'Authentication failed. Please login again.';
        } else if (error.message.includes('403')) {
          errorMessage = 'Access denied. Please contact support.';
        } else if (error.message.includes('404')) {
          errorMessage = 'Order not found. Please refresh the page.';
        } else if (error.message.includes('500')) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50 p-4">
      {/* Animated background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-transparent to-blue-500/10 animate-pulse"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_0%,transparent_50%)]"></div>
      
      <div className="relative bg-gradient-to-br from-gray-900 via-red-900 to-black rounded-3xl shadow-2xl w-full max-w-lg mx-auto max-h-[95vh] overflow-y-auto border border-red-500/30 backdrop-blur-sm">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-transparent to-red-500/20 rounded-3xl blur-xl"></div>
        
        <div className="relative">
          <div className="sticky top-0 bg-gradient-to-r from-red-600 via-red-700 to-red-800 rounded-t-3xl px-6 py-4 border-b border-red-500/30 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center shadow-lg">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute inset-0 w-12 h-12 bg-red-400 rounded-full animate-ping opacity-20"></div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white bg-gradient-to-r from-white to-red-100 bg-clip-text text-transparent">
                    Repayment
                  </h2>
                  <p className="text-xs text-red-200">Complete your payment</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-3 hover:bg-white/20 rounded-full transition-all duration-300 hover:scale-110 hover:rotate-90 group"
              >
                <X className="w-6 h-6 text-white group-hover:text-red-200 transition-colors" />
              </button>
            </div>
          </div>

          <div className="p-6">
            {loadingDetails ? (
          <div className="flex items-center justify-center py-12">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-12 h-12 border-4 border-red-600/20 border-t-red-600 rounded-full animate-spin animation-delay-150"></div>
            </div>
            <span className="ml-4 text-white/70 font-medium">Loading information...</span>
          </div>
        ) : (
          <>
            {/* Order Details */}
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-red-500/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:border-red-400/40">
              <div className="flex items-center space-x-3 mb-4">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500/30 to-blue-600/30 rounded-full flex items-center justify-center shadow-lg">
                    <Film className="w-5 h-5 text-blue-300" />
                  </div>
                  <div className="absolute inset-0 w-10 h-10 bg-blue-400 rounded-full animate-pulse opacity-20"></div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                    Order Information
                  </h3>
                  <p className="text-xs text-blue-300">Order details</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-white/70 font-medium">Movie:</span>
                  <span className="font-semibold text-white">{order?.movieName || 'Unknown'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-white/70 font-medium">Date:</span>
                  <span className="font-semibold text-white">{order?.date}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-white/70 font-medium">Time:</span>
                  <span className="font-semibold text-white">{order?.startTime} - {order?.endTime}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-white/70 font-medium">Total Amount:</span>
                  <span className="text-2xl font-bold text-red-400">${order?.price}</span>
                </div>
                {orderDetails && (
                  <>
                    <div className="flex justify-between items-center py-2 border-b border-white/10">
                      <span className="text-white/70 font-medium">Seats:</span>
                      <span className="font-semibold text-white">
                        {orderDetails?.orderDetails?.map((detail: any) => 
                          `${detail.seat.seat_row}${detail.seat.seat_column}`
                        ).join(', ') || 'N/A'}
                      </span>
                    </div>
                    {orderDetails.orderExtras && orderDetails.orderExtras.length > 0 && (
                      <div className="flex justify-between items-center py-2">
                        <span className="text-white/70 font-medium">Food:</span>
                        <span className="font-semibold text-white">
                          {orderDetails.orderExtras.map((extra: any) => 
                            `${extra.product.name} (x${extra.quantity})`
                          ).join(', ')}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Payment Methods */}
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500/30 to-green-600/30 rounded-full flex items-center justify-center shadow-lg">
                    <CreditCard className="w-5 h-5 text-green-300" />
                  </div>
                  <div className="absolute inset-0 w-10 h-10 bg-green-400 rounded-full animate-pulse opacity-20"></div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white bg-gradient-to-r from-white to-green-200 bg-clip-text text-transparent">
                    Select Payment Method
                  </h3>
                  <p className="text-xs text-green-300">Select payment method</p>
                </div>
              </div>
              <div className="space-y-3">
                {loadingPaymentMethods ? (
                  <div className="p-6 border-2 border-dashed border-red-500/30 rounded-xl bg-black/40 backdrop-blur-sm">
                    <div className="flex items-center justify-center space-x-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-500"></div>
                      <span className="text-white/70 font-medium">Loading payment methods...</span>
                    </div>
                    <div className="text-xs text-white/50 mt-2 text-center">Fetching from API...</div>
                  </div>
                ) : paymentMethods.length > 0 ? (
                  paymentMethods.map((method) => (
                    <label
                      key={method.id}
                      className="flex items-center p-4 border-2 border-red-500/30 rounded-xl cursor-pointer hover:border-red-400/60 hover:bg-black/60 transition-all duration-300 group bg-black/20 backdrop-blur-sm shadow-lg hover:shadow-xl hover:scale-105"
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={selectedPaymentMethod === method.id}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                        className="mr-4 w-5 h-5 text-red-600 focus:ring-red-500"
                      />
                      <div className="relative">
                        <CreditCard className="w-6 h-6 mr-3 text-red-400 group-hover:text-red-300 transition-colors" />
                        {selectedPaymentMethod === method.id && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                        )}
                      </div>
                      <span className="font-semibold text-white group-hover:text-red-300 transition-colors">{method.name}</span>
                    </label>
                  ))
                ) : (
                  <div className="p-6 border-2 border-dashed border-red-500/30 rounded-xl bg-black/40 backdrop-blur-sm">
                    <div className="text-center">
                      <div className="text-white/60 font-medium mb-2">No payment methods available</div>
                      <div className="text-xs text-white/40">Payment methods count: {paymentMethods.length}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Warning */}
            <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-2xl p-4 mb-6 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-start">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-yellow-500/30 to-orange-500/30 rounded-full flex items-center justify-center mr-3 flex-shrink-0 shadow-lg">
                    <AlertCircle className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div className="absolute inset-0 w-10 h-10 bg-yellow-400 rounded-full animate-pulse opacity-20"></div>
                </div>
                <div className="text-sm">
                  <p className="font-bold mb-1 text-yellow-300 bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                    Important Notice:
                  </p>
                  <p className="text-yellow-200">This order is currently in "pending" status. Repayment will create a new order with similar information.</p>
                </div>
              </div>
            </div>

            {/* Debug Information (Development Only) */}
            {process.env.NODE_ENV === 'development' && (
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-2xl p-4 mb-6 shadow-lg">
                <div className="flex items-start">
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full flex items-center justify-center mr-3 flex-shrink-0 shadow-lg">
                      <div className="w-5 h-5 text-blue-300">🐛</div>
                    </div>
                  </div>
                  <div className="text-sm flex-1">
                    <p className="font-bold mb-2 text-blue-300 bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
                      Debug Information:
                    </p>
                    <div className="space-y-1 text-xs text-blue-200">
                      <div><strong>Selected Payment Method:</strong> {selectedPaymentMethod}</div>
                      <div><strong>Available Methods:</strong> {paymentMethods.map(m => `${m.name}(${m.id})`).join(', ')}</div>
                      <div><strong>Order ID:</strong> {order?.id}</div>
                      <div><strong>Schedule ID:</strong> {orderDetails?.schedule_id || order?.schedule_id || order?.schedule?.id}</div>
                      <div><strong>Total Price:</strong> {orderDetails?.total_prices || order?.total_prices || order?.price}</div>
                      <div><strong>Expected Format:</strong></div>
                      <div className="ml-2 text-xs text-blue-300 font-mono">
                        {JSON.stringify({
                          payment_method_id: parseInt(selectedPaymentMethod),
                          total_prices: orderDetails?.total_prices || order?.total_prices || order?.price,
                          promotion_id: orderDetails?.promotion_id || order?.promotion_id || 1,
                          schedule_id: parseInt((orderDetails?.schedule_id || order?.schedule_id || order?.schedule?.id)?.toString() || '0'),
                          seats: orderDetails?.orderDetails?.map((detail: any) => ({
                            id: detail.seat.id,
                            audience_type: detail.ticketType.audience_type || 'adult'
                          })) || [],
                          products: orderDetails?.orderExtras?.map((extra: any) => ({
                            product_id: extra.product.id,
                            quantity: extra.quantity
                          })) || [],
                          customer_id: orderDetails?.customer_id || order?.customer_id
                        }, null, 2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border-2 border-gray-600 rounded-xl text-white hover:bg-gray-700 hover:border-gray-500 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl hover:scale-105 group"
              >
                <div className="flex items-center justify-center">
                  <span className="group-hover:scale-110 transition-transform">Cancel</span>
                </div>
              </button>
              <button
                onClick={handleRepayment}
                disabled={isLoading || !selectedPaymentMethod}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 via-red-700 to-red-800 text-white rounded-xl hover:from-red-700 hover:via-red-800 hover:to-red-900 disabled:from-gray-600 disabled:via-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg hover:shadow-2xl transform hover:scale-105 disabled:transform-none group"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    <span>Processing...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <CreditCard className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                    <span className="group-hover:scale-110 transition-transform">Pay</span>
                  </div>
                )}
              </button>
            </div>
          </>
        )}
          </div>
        </div>
      </div>
    </div>
  );
} 