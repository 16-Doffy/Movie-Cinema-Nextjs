"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  XCircle,
  RefreshCw,
  Home,
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  CreditCard,
} from "lucide-react";
import PageLayout from "@/components/common/PageLayout";
import BackButton from "@/components/common/BackButton";
import { Button } from "@/components/ui/button";
import { getOrderByOrderId } from "@/api/modules/order";
import { useUserRole } from "@/hooks/use-user-role";

export const dynamic = "force-dynamic";

interface PaymentResultData {
  status: "success" | "failure" | "pending";
  orderId?: string;
  total?: number;
  paymentMethod?: string;
  transactionId?: string;
  message?: string;
}

export default function BookingResultPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { role, isAdmin, isEmployee, isLoading: roleLoading } = useUserRole();
  const [paymentData, setPaymentData] = useState<PaymentResultData | null>(
    null
  );
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const status = searchParams.get("status") as
      | "success"
      | "failure"
      | "pending";
    const orderId = searchParams.get("orderId");
    const total = searchParams.get("total");
    const paymentMethod = searchParams.get("paymentMethod");
    const transactionId = searchParams.get("transactionId");
    const message = searchParams.get("message");
    const isAdminParam = searchParams.get("isAdmin");

    console.log("🔍 Debug URL Parameters:");
    console.log("Status:", status);
    console.log("OrderId:", orderId);
    console.log("Total:", total);
    console.log("PaymentMethod:", paymentMethod);
    console.log("TransactionId:", transactionId);
    console.log("Message:", message);
    console.log("IsAdmin:", isAdminParam);
    console.log("Full URL:", window.location.href);

    if (status) {
      setPaymentData({
        status,
        orderId: orderId || undefined,
        total: total ? Number(total) : undefined,
        paymentMethod: paymentMethod || undefined,
        transactionId: transactionId || undefined,
        message: message ? decodeURIComponent(message) : undefined,
      });

      if (orderId && status === "success") {
        getOrderByOrderId(orderId)
          .then((order) => {
            if (order) {
              setOrderDetails({
                ticketId: order.id,
                movieName: order.movie?.name || "",
                showTime: order.schedule?.start_time || "",
                theater: order.cinemaroom?.name || "",
                seats:
                  order.orderDetails?.map(
                    (d: any) =>
                      `${d.seat.seat_row}${d.seat.seat_column} - ${d.ticketType.ticket_name}`
                  ) || [],
                price: Number(order.total_prices) || 0,
              });
            }
          })
          .catch((error) => {
            console.error("Error fetching order details:", error);
          })
          .finally(() => {
            setIsLoading(false);
          });
      } else {
        setIsLoading(false);
      }
    } else {
      // Redirect based on role
      if (isAdmin || isEmployee) {
        router.push("/admin/employee-booking");
      } else {
        router.push("/booking");
      }
    }
  }, [searchParams, router, isAdmin, isEmployee]);

  // Helper function to get appropriate back URL based on role
  const getBackUrl = () => {
    if (isAdmin || isEmployee) {
      return "/admin/employee-booking";
    }
    return "/booking";
  };

  // Helper function to get appropriate home URL based on role
  const getHomeUrl = () => {
    if (isAdmin || isEmployee) {
      return "/admin/employee-booking";
    }
    return "/";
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

  const handleRetry = () => {
    // Clear any stored booking data and go back to booking
    localStorage.removeItem("latest_ticket");
    router.push(getBackUrl());
  };

  const handleGoHome = () => {
    router.push(getHomeUrl());
  };

  const handleGoBack = () => {
    router.push(getBackUrl());
  };

  const handleViewTicket = () => {
    if (paymentData?.orderId) {
      router.push(`/tickets/${paymentData.orderId}`);
    }
  };

  // Show loading while checking role
  if (roleLoading) {
    return (
      <PageLayout>
        <div className="w-full max-w-md mx-auto mt-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Đang kiểm tra quyền truy cập...</p>
        </div>
      </PageLayout>
    );
  }

  if (isLoading) {
    return (
      <PageLayout>
        <div className="w-full max-w-md mx-auto mt-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Đang xử lý kết quả thanh toán...</p>
        </div>
      </PageLayout>
    );
  }

  if (paymentData?.status === "success") {
    const price = paymentData.total || orderDetails?.price || 0;

    return (
      <PageLayout>
        <BackButton
          href={getBackUrl()}
          label={getBackLabel()}
          className="ml-0 mt-4"
        />

        <div className="w-full max-w-md mx-auto mt-8">
          <div className="text-center mb-8">
            <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500/20 to-red-700/20 rounded-full mb-6">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-red-700/10 rounded-full animate-ping"></div>
              <CheckCircle className="h-12 w-12 text-red-400 relative z-10" />
            </div>

            <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-green-400 to-green-600 bg-clip-text text-transparent">
              Thanh Toán Thành Công!
            </h1>

            <p className="text-gray-400 text-center leading-relaxed">
              Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi. Vé của bạn đã được
              xác nhận và gửi qua email.
            </p>
          </div>

          <div className="bg-gradient-to-r from-red-500/10 to-red-700/10 border border-red-500/30 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-3">
              <CreditCard className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-red-300 font-semibold mb-3">
                  Chi tiết thanh toán:
                </h3>
                <div className="space-y-2 text-sm">
                  {paymentData.paymentMethod && (
                    <div className="flex justify-between">
                      <span className="text-gray-300">Phương thức:</span>
                      <span className="text-black-300 font-medium">
                        {paymentData.paymentMethod}
                      </span>
                    </div>
                  )}
                  {paymentData.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-gray-300">Mã giao dịch:</span>
                      <span className="text-green-300 font-medium">
                        {paymentData.transactionId}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-300">Số tiền:</span>
                    <span className="text-green-300 font-medium">
                      {price.toLocaleString()} VNĐ
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {orderDetails && (
            <div className="bg-gray-700/30 border border-gray-600/30 rounded-xl p-6 mb-8">
              <h3 className="text-white font-semibold mb-3">Thông tin vé:</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Phim:</span>
                  <span className="text-white">{orderDetails.movieName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Suất chiếu:</span>
                  <span className="text-white">{orderDetails.showTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Rạp:</span>
                  <span className="text-white">{orderDetails.theater}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Ghế:</span>
                  <span className="text-white">
                    {orderDetails.seats.join(", ")}
                  </span>
                </div>
              </div>
            </div>
          )}
          <div className="space-y-4">
            <Button
              onClick={handleViewTicket}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Xem Chi Tiết Vé
            </Button>

            <Button
              onClick={handleGoHome}
              variant="outline"
              className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:text-white py-3 transition-all duration-200"
            >
              <Home className="h-4 w-4 mr-2" />
              {getHomeLabel()}
            </Button>
          </div>
          <div className="mt-8 p-4 bg-gray-700/30 rounded-lg border border-gray-600/30">
            <p className="text-xs text-gray-400 text-center">
              Một email xác nhận đã được gửi đến địa chỉ email của bạn. Vui lòng
              kiểm tra hộp thư và thư mục spam.
            </p>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (paymentData?.status === "failure") {
    return (
      <PageLayout>
        <BackButton
          href={getBackUrl()}
          label={getBackLabel()}
          className="ml-0 mt-4"
        />

        <div className="w-full max-w-md mx-auto mt-8">
          <div className="text-center mb-8">
            <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500/20 to-red-700/20 rounded-full mb-6">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-red-700/10 rounded-full animate-ping"></div>
              <XCircle className="h-12 w-12 text-red-400 relative z-10" />
            </div>

            <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
              Thanh Toán Thất Bại
            </h1>

            <p className="text-gray-400 text-center leading-relaxed">
              {paymentData.message ||
                "Rất tiếc, quá trình thanh toán của bạn không thể hoàn tất. Vui lòng thử lại hoặc chọn phương thức thanh toán khác."}
            </p>
          </div>

          <div className="bg-gradient-to-r from-red-500/10 to-red-700/10 border border-red-500/30 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-red-300 font-semibold mb-2">
                  Nguyên nhân có thể:
                </h3>
                <ul className="text-sm text-gray-300 space-y-1">
                  <li>• Thông tin thẻ không chính xác</li>
                  <li>• Số dư tài khoản không đủ</li>
                  <li>• Kết nối mạng không ổn định</li>
                  <li>• Hệ thống thanh toán tạm thời bị lỗi</li>
                  <li>• Giao dịch bị hủy bởi người dùng</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <Button
              onClick={handleRetry}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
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
              {getHomeLabel()}
            </Button>
          </div>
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

  if (paymentData?.status === "pending") {
    return (
      <PageLayout>
        <BackButton
          href={getBackUrl()}
          label={getBackLabel()}
          className="ml-0 mt-4"
        />

        <div className="w-full max-w-md mx-auto mt-8">
          <div className="text-center mb-8">
            <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-500/20 to-yellow-700/20 rounded-full mb-6">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-yellow-700/10 rounded-full animate-ping"></div>
              <RefreshCw className="h-12 w-12 text-yellow-400 relative z-10 animate-spin" />
            </div>

            <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
              Đang Xử Lý Thanh Toán
            </h1>

            <p className="text-gray-400 text-center leading-relaxed">
              Giao dịch của bạn đang được xử lý. Vui lòng chờ trong giây lát...
            </p>
          </div>

          <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-700/10 border border-yellow-500/30 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-yellow-300 font-semibold mb-2">Lưu ý:</h3>
                <ul className="text-sm text-gray-300 space-y-1">
                  <li>• Giao dịch có thể mất vài phút để hoàn tất</li>
                  <li>• Vui lòng không đóng trình duyệt</li>
                  <li>• Kiểm tra email để biết kết quả cuối cùng</li>
                  <li>• Liên hệ hỗ trợ nếu chờ quá lâu</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Button
              onClick={handleGoHome}
              variant="outline"
              className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:text-white py-3 transition-all duration-200"
            >
              <Home className="h-4 w-4 mr-2" />
              {getHomeLabel()}
            </Button>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!paymentData?.status) {
    return (
      <PageLayout>
        <div className="w-full max-w-md mx-auto mt-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Đang chuyển hướng...</p>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="w-full max-w-md mx-auto mt-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Đang chuyển hướng...</p>
      </div>
    </PageLayout>
  );
}
