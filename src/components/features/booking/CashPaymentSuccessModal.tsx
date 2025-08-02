"use client";

import React from "react";
import {
  CheckCircle,
  X,
  Film,
  CreditCard,
  Receipt,
  User,
  ShoppingBag,
  Home,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUserRole } from "@/hooks/use-user-role";
import { useRouter } from "next/navigation";

interface CashPaymentSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: {
    id: string;
    total_prices: string;
    status: string;
    created_at: string;
    payment_method: {
      name: string;
      type: string;
    };
    schedule: {
      movie: {
        name: string;
      };
      show_time: string;
      cinema_room: {
        name: string;
      };
    };
    seats: Array<{
      seat_row: string;
      seat_column: string;
      audience_type: string;
      ticket_type: {
        ticket_name: string;
        price: number;
      };
    }>;
    orderExtras?: Array<{
      product: {
        name: string;
        type: string;
      };
      quantity: number;
      unit_price: string;
    }>;
    customer?: {
      username: string;
      email: string;
    };
    promotion?: {
      title: string;
      discount: number;
    };
  } | null;
  formatCurrency: (amount: string | number) => string;
  formatDate: (dateString: string) => string;
}

export function CashPaymentSuccessModal({
  isOpen,
  onClose,
  orderData,
  formatCurrency,
  formatDate,
}: CashPaymentSuccessModalProps) {
  const { isAdmin, isEmployee } = useUserRole();
  const router = useRouter();

  if (!isOpen || !orderData) return null;

  // Helper function to get appropriate back URL based on role
  const getBackUrl = () => {
    if (isAdmin || isEmployee) {
      return '/admin/employee-booking';
    }
    return '/booking';
  };

  // Helper function to get appropriate home URL based on role
  const getHomeUrl = () => {
    if (isAdmin || isEmployee) {
      return '/admin/employee-booking';
    }
    return '/';
  };

  // Helper function to get appropriate back label based on role
  const getBackLabel = () => {
    if (isAdmin || isEmployee) {
      return "Về Employee Booking";
    }
    return "Về trang chủ";
  };

  // Helper function to get appropriate home label based on role
  const getHomeLabel = () => {
    if (isAdmin || isEmployee) {
      return "Về Admin Panel";
    }
    return "Về Trang Chủ";
  };



  const handleGoBack = () => {
    onClose();
    router.push(getBackUrl());
  };

  const handleGoHome = () => {
    onClose();
    router.push(getHomeUrl());
  };



  return (
    <div className="fixed inset-0 bg-gradient-to-br from-black/70 via-purple-900/20 to-blue-900/20 backdrop-blur-md flex items-center justify-center z-[60] p-4">
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border border-white/20 dark:border-gray-700/50 rounded-2xl shadow-2xl p-6 max-w-md w-full max-h-[85vh] overflow-y-auto relative">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-blue-50/30 to-purple-50/50 dark:from-green-900/10 dark:via-blue-900/10 dark:to-purple-900/10 rounded-2xl -z-10"></div>
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 dark:from-green-500 dark:to-emerald-600 rounded-full flex items-center justify-center shadow-lg animate-pulse">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text text-transparent">
                Thanh Toán Thành Công!
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors duration-200"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-4">
          {/* Payment Information */}
          <div className="bg-gradient-to-br from-green-100 via-emerald-50 to-green-50 dark:from-green-900/30 dark:via-emerald-900/20 dark:to-green-900/20 border border-green-300/50 dark:border-green-600/50 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
                <CreditCard className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-green-800 dark:text-green-200">Chi tiết thanh toán</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <span className="text-green-700 dark:text-green-300 font-medium">Phương thức:</span>
                <span className="font-bold text-green-800 dark:text-green-200">{orderData.payment_method.name}</span>
              </div>
              <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <span className="text-green-700 dark:text-green-300 font-medium">Số tiền:</span>
                <span className="font-bold text-green-800 dark:text-green-200 text-lg">{orderData.total_prices}</span>
              </div>
              <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <span className="text-green-700 dark:text-green-300 font-medium">Mã đơn hàng:</span>
                <span className="font-bold text-green-800 dark:text-green-200">{orderData.id}</span>
              </div>
            </div>
          </div>

          {/* Movie Information */}
          <div className="bg-gradient-to-br from-blue-100 via-indigo-50 to-blue-50 dark:from-blue-900/30 dark:via-indigo-900/20 dark:to-blue-900/20 border border-blue-300/50 dark:border-blue-600/50 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <Film className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-blue-800 dark:text-blue-200">Thông tin vé</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <span className="text-blue-700 dark:text-blue-300 font-medium">Phim:</span>
                <span className="font-bold text-blue-800 dark:text-blue-200">{orderData.schedule.movie.name}</span>
              </div>
              <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <span className="text-blue-700 dark:text-blue-300 font-medium">Suất chiếu:</span>
                <span className="font-bold text-blue-800 dark:text-blue-200">{formatDate(orderData.schedule.show_time)}</span>
              </div>
              <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <span className="text-blue-700 dark:text-blue-300 font-medium">Rạp:</span>
                <span className="font-bold text-blue-800 dark:text-blue-200">{orderData.schedule.cinema_room.name}</span>
              </div>
              <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <span className="text-blue-700 dark:text-blue-300 font-medium">Ghế:</span>
                <span className="font-bold text-blue-800 dark:text-blue-200">
                  {orderData.seats.map(seat => `${seat.seat_row}${seat.seat_column} - ${seat.ticket_type.ticket_name}`).join(", ")}
                </span>
              </div>
            </div>
          </div>

          {/* Food & Beverages */}
          {orderData.orderExtras && orderData.orderExtras.length > 0 && (
            <div className="bg-gradient-to-br from-orange-100 via-amber-50 to-orange-50 dark:from-orange-900/30 dark:via-amber-900/20 dark:to-orange-900/20 border border-orange-300/50 dark:border-orange-600/50 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-amber-600 rounded-lg flex items-center justify-center shadow-md">
                  <ShoppingBag className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-bold text-orange-800 dark:text-orange-200">Đồ ăn & Thức uống</h3>
              </div>
              <div className="space-y-2 text-sm">
                {orderData.orderExtras.map((item, index) => (
                  <div key={index} className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                    <span className="text-orange-700 dark:text-orange-300 font-medium">{item.product.name} x{item.quantity}</span>
                    <span className="font-bold text-orange-800 dark:text-orange-200">{formatCurrency(parseInt(item.unit_price) * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Promotion */}
          {orderData.promotion && (
            <div className="bg-gradient-to-br from-purple-100 via-pink-50 to-purple-50 dark:from-purple-900/30 dark:via-pink-900/20 dark:to-purple-900/20 border border-purple-300/50 dark:border-purple-600/50 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-md">
                  <Receipt className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-bold text-purple-800 dark:text-purple-200">Khuyến mãi</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <span className="text-purple-700 dark:text-purple-300 font-medium">{orderData.promotion.title}</span>
                  <span className="font-bold text-purple-800 dark:text-purple-200">-{formatCurrency(orderData.promotion.discount)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Customer Information */}
          {orderData.customer && (
            <div className="bg-gradient-to-br from-gray-100 via-slate-50 to-gray-50 dark:from-gray-900/30 dark:via-slate-900/20 dark:to-gray-900/20 border border-gray-300/50 dark:border-gray-600/50 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-gray-500 to-slate-600 rounded-lg flex items-center justify-center shadow-md">
                  <User className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-gray-200">Thông tin khách hàng</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                  <span className="text-gray-700 dark:text-gray-300 font-medium">Tên:</span>
                  <span className="font-bold text-gray-800 dark:text-gray-200">{orderData.customer.username}</span>
                </div>
                {orderData.customer.email && (
                  <div className="flex justify-between p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                    <span className="text-gray-700 dark:text-gray-300 font-medium">Email:</span>
                    <span className="font-bold text-gray-800 dark:text-gray-200">{orderData.customer.email}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Button
            onClick={handleGoBack}
            className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {getBackLabel()}
          </Button>

          <Button
            onClick={handleGoHome}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <Home className="h-4 w-4 mr-2" />
            {getHomeLabel()}
          </Button>
        </div>

        <div className="mt-6 p-4 bg-gradient-to-br from-gray-100 via-slate-50 to-gray-50 dark:from-gray-900/30 dark:via-slate-900/20 dark:to-gray-900/20 rounded-xl border border-gray-300/50 dark:border-gray-600/50 shadow-lg">
          <p className="text-xs text-gray-600 dark:text-gray-400 text-center font-medium">
            ✉️ Một email xác nhận đã được gửi đến địa chỉ email của bạn. 
            Vui lòng kiểm tra hộp thư và thư mục spam.
          </p>
        </div>
      </div>
    </div>
  );
} 