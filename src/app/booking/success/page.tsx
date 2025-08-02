"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, Download, Home, Ticket, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BookingSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState<string>("");
  const [orderDetails, setOrderDetails] = useState<any>(null);

  useEffect(() => {
    // Lấy thông tin đơn hàng từ URL params
    const order = searchParams.get("orderId");
    const details = searchParams.get("details");
    
    if (order) {
      setOrderId(order);
    }
    
    if (details) {
      try {
        setOrderDetails(JSON.parse(decodeURIComponent(details)));
      } catch (error) {
        console.error("Error parsing order details:", error);
      }
    }
  }, [searchParams]);

  const handleDownloadTicket = () => {
    // TODO: Implement ticket download
    console.log("Downloading ticket for order:", orderId);
  };

  const handleSendEmail = () => {
    // TODO: Implement email sending
    console.log("Sending email for order:", orderId);
  };

  const handleGoHome = () => {
    router.push("/");
  };

  const handleViewTickets = () => {
    router.push("/tickets");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-sm sm:max-w-md w-full">
        {/* Success Icon */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-16 h-16 sm:w-24 sm:h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-3 sm:mb-4">
            <CheckCircle className="w-8 h-8 sm:w-12 sm:h-12 text-green-400" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mb-2">
            Đặt vé thành công!
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">
            Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi
          </p>
        </div>

        {/* Order Details */}
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="space-y-3 sm:space-y-4">
            {orderId && (
              <div>
                <p className="text-sm text-gray-400 mb-1">Mã đơn hàng:</p>
                <p className="text-white font-mono text-sm bg-gray-700/50 px-3 py-2 rounded">
                  {orderId}
                </p>
              </div>
            )}
            
            {orderDetails && (
              <div>
                <p className="text-sm text-gray-400 mb-1">Chi tiết:</p>
                <div className="text-white text-sm space-y-1">
                  {orderDetails.movie && (
                    <p>🎬 {orderDetails.movie}</p>
                  )}
                  {orderDetails.showtime && (
                    <p>🕒 {orderDetails.showtime}</p>
                  )}
                  {orderDetails.seats && (
                    <p>💺 {orderDetails.seats}</p>
                  )}
                  {orderDetails.total && (
                    <p>💰 {orderDetails.total}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 sm:space-y-3">
          <Button
            onClick={handleDownloadTicket}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 sm:py-3 text-sm sm:text-base"
          >
            <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            Tải vé
          </Button>
          
          <Button
            onClick={handleSendEmail}
            variant="outline"
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 py-2.5 sm:py-3 text-sm sm:text-base"
          >
            <Mail className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            Gửi email xác nhận
          </Button>
          
          <Button
            onClick={handleViewTickets}
            variant="outline"
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 py-2.5 sm:py-3 text-sm sm:text-base"
          >
            <Ticket className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            Xem vé của tôi
          </Button>
          
          <Button
            onClick={handleGoHome}
            variant="outline"
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 py-2.5 sm:py-3 text-sm sm:text-base"
          >
            <Home className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            Về trang chủ
          </Button>
        </div>

        {/* Additional Info */}
        <div className="mt-6 sm:mt-8 text-center">
          <p className="text-xs sm:text-sm text-gray-500 mb-2">
            Vé đã được gửi đến email của bạn
          </p>
          <p className="text-xs text-gray-600">
            Vui lòng kiểm tra email và spam folder
          </p>
        </div>
      </div>
    </div>
  );
} 