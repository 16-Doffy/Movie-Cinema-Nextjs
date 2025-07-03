"use client";

import { useRouter } from "next/navigation";
import { XCircle, RefreshCw, Home, ArrowLeft, AlertTriangle } from "lucide-react";
import PageLayout from '@/components/common/PageLayout';
import BackButton from '@/components/common/BackButton';
import { Button } from '@/components/ui/button';

export default function PaymentFailurePage() {
  const router = useRouter();

  const handleRetry = () => {
    router.push('/booking');
  };

  const handleGoHome = () => {
    router.push('/');
  };

  const handleGoBack = () => {
    router.push('/booking');
  };

  return (
    <PageLayout>
      <BackButton href="/booking" label="Quay lại đặt vé" className="ml-0 mt-4" />
      
      <div className="w-full max-w-md mx-auto mt-8">
        {/* Failure Icon */}
        <div className="text-center mb-8">
          <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500/20 to-red-700/20 rounded-full mb-6">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-red-700/10 rounded-full animate-ping"></div>
            <XCircle className="h-12 w-12 text-red-400 relative z-10" />
          </div>
          
          <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
            Thanh Toán Thất Bại
          </h1>
          
          <p className="text-gray-400 text-center leading-relaxed">
            Rất tiếc, quá trình thanh toán của bạn không thể hoàn tất. 
            Vui lòng thử lại hoặc chọn phương thức thanh toán khác.
          </p>
        </div>

        {/* Error Details */}
        <div className="bg-gradient-to-r from-red-500/10 to-red-700/10 border border-red-500/30 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-red-300 font-semibold mb-2">Nguyên nhân có thể:</h3>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Thông tin thẻ không chính xác</li>
                <li>• Số dư tài khoản không đủ</li>
                <li>• Kết nối mạng không ổn định</li>
                <li>• Hệ thống thanh toán tạm thời bị lỗi</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Button
            onClick={handleRetry}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Thử Lại Thanh Toán
          </Button>

          <Button
            onClick={handleGoBack}
            variant="outline"
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:text-white py-3 transition-all duration-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay Lại Xác Nhận
          </Button>

          <Button
            onClick={handleGoHome}
            variant="outline"
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:text-white py-3 transition-all duration-200"
          >
            <Home className="h-4 w-4 mr-2" />
            Về Trang Chủ
          </Button>
        </div>

        {/* Support Information */}
        <div className="mt-8 p-4 bg-gray-700/30 rounded-lg border border-gray-600/30">
          <p className="text-xs text-gray-400 text-center">
            Nếu vấn đề vẫn tiếp tục, vui lòng liên hệ hỗ trợ khách hàng: 
            <br />
            <span className="text-blue-400">support@cinema.com</span> hoặc 
            <span className="text-blue-400"> 1900-1234</span>
          </p>
        </div>
      </div>
    </PageLayout>
  );
} 