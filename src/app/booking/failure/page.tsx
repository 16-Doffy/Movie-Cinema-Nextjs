"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { XCircle, ArrowLeft, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BookingFailurePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [orderId, setOrderId] = useState<string>("");

  useEffect(() => {
    // Lấy thông tin lỗi từ URL params
    const error = searchParams.get("error");
    const order = searchParams.get("orderId");
    
    if (error) {
      setErrorMessage(decodeURIComponent(error));
    } else {
      setErrorMessage("Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại.");
    }
    
    if (order) {
      setOrderId(order);
    }
  }, [searchParams]);

  const handleRetry = () => {
    // Clear any stored booking data and go back to booking
    localStorage.removeItem("latest_ticket");
    router.push("/booking");
  };

  const handleGoHome = () => {
    router.push("/");
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-sm sm:max-w-md w-full">
        {/* Error Icon */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-16 h-16 sm:w-24 sm:h-24 bg-red-500/20 rounded-full flex items-center justify-center mb-3 sm:mb-4">
            <XCircle className="w-8 h-8 sm:w-12 sm:h-12 text-red-400" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mb-2">
            Thanh toán thất bại
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">
            Rất tiếc, quá trình thanh toán của bạn không thành công
          </p>
        </div>

        {/* Error Details */}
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
            
            <div>
              <p className="text-sm text-gray-400 mb-1">Lý do:</p>
              <p className="text-red-300 text-sm">
                {errorMessage}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 sm:space-y-3">
          <Button
            onClick={handleRetry}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 sm:py-3 text-sm sm:text-base"
          >
            <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            Thử lại thanh toán
          </Button>
          
          <Button
            onClick={handleGoBack}
            variant="outline"
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-700 py-2.5 sm:py-3 text-sm sm:text-base"
          >
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            Quay lại trang đặt vé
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

        {/* Help Section */}
        <div className="mt-6 sm:mt-8 text-center">
          <p className="text-xs sm:text-sm text-gray-500 mb-2">
            Cần hỗ trợ?
          </p>
          <div className="flex justify-center space-x-3 sm:space-x-4 text-xs sm:text-sm">
            <button 
              onClick={() => router.push("/contact")}
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              Liên hệ hỗ trợ
            </button>
            <button 
              onClick={() => router.push("/faq")}
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              FAQ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 