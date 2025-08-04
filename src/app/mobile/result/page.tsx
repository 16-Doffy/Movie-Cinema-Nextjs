"use client";

import { useEffect, useState, Suspense } from "react";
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
import Cookies from "js-cookie";

export const dynamic = "force-dynamic";

interface PaymentResultData {
  status: "success" | "failure" | "pending";
  orderId?: string;
  total?: number;
  paymentMethod?: string;
  transactionId?: string;
  message?: string;
}

function MobileResultPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [paymentData, setPaymentData] = useState<PaymentResultData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Debug authentication state
    console.log("🔐 Mobile Result - Debug Authentication State:");
    console.log("All Cookies:", document.cookie);
    console.log("Access Token:", Cookies.get("accessToken"));
    console.log("Refresh Token:", Cookies.get("refreshToken"));
    console.log("User ID:", Cookies.get("userId"));

    const status = searchParams.get("status") as "success" | "failure" | "pending";
    const orderId = searchParams.get("orderId");
    const total = searchParams.get("total");
    const paymentMethod = searchParams.get("paymentMethod");
    const transactionId = searchParams.get("transactionId");
    const message = searchParams.get("message");

    console.log("🔍 Mobile Result - Debug URL Parameters:");
    console.log("Status:", status);
    console.log("OrderId:", orderId);
    console.log("Total:", total);
    console.log("PaymentMethod:", paymentMethod);
    console.log("TransactionId:", transactionId);
    console.log("Message:", message);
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
    } else {
      // No status parameter - redirect to home
      console.log("⚠️ No status parameter, redirecting to home");
      router.push("/");
      return;
    }

    setIsLoading(false);
  }, [searchParams, router]);

  const handleGoHome = () => {
    router.push("/");
  };

  const handleGoBack = () => {
    router.push("/mobile/movies");
  };

  const handleViewTicket = () => {
    if (paymentData?.orderId) {
      router.push(`/tickets/${paymentData.orderId}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-white">Processing payment result...</p>
        </div>
      </div>
    );
  }

  if (!paymentData) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Invalid Result</h2>
          <p className="text-gray-400 mb-6">No payment data found</p>
          <button 
            onClick={handleGoHome}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        <button
          onClick={handleGoBack}
          className="text-white hover:text-blue-400 flex items-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="text-sm font-medium">Back</span>
        </button>
        
        <h1 className="text-white font-bold text-lg">Payment Result</h1>
        
        <div className="w-20"></div> {/* Spacer for centering */}
      </div>

      {/* Main Content */}
      <div className="pt-16 pb-24 px-4">
        <div className="max-w-md mx-auto">
          {/* Result Icon */}
          <div className="text-center mb-8">
            {paymentData.status === "success" ? (
              <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
            ) : (
              <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="h-12 w-12 text-red-500" />
              </div>
            )}
          </div>

          {/* Result Message */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              {paymentData.status === "success" ? "Payment Successful!" : "Payment Failed"}
            </h2>
            <p className="text-gray-400">
              {paymentData.status === "success" 
                ? "Your booking has been confirmed. You will receive a confirmation email shortly."
                : paymentData.message || "There was an issue processing your payment. Please try again."
              }
            </p>
          </div>

          {/* Payment Details */}
          {paymentData.status === "success" && (
            <div className="bg-gray-800/50 rounded-lg p-4 mb-6 border border-gray-700/50">
              <h3 className="font-semibold text-white mb-3">Booking Details</h3>
              
              {paymentData.total && (
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Total Amount:</span>
                  <span className="text-white font-bold">{paymentData.total.toLocaleString()} ₫</span>
                </div>
              )}
              
              {paymentData.paymentMethod && (
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Payment Method:</span>
                  <span className="text-white">{paymentData.paymentMethod}</span>
                </div>
              )}
              
              {paymentData.transactionId && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Transaction ID:</span>
                  <span className="text-white text-sm">{paymentData.transactionId}</span>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-4">
            {paymentData.status === "success" && paymentData.orderId && (
              <button
                onClick={handleViewTicket}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                View Ticket
              </button>
            )}
            
            {paymentData.status === "failure" && (
              <button
                onClick={handleGoBack}
                className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            )}
            
            <button
              onClick={handleGoHome}
              className="w-full bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MobileResultPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-white">Loading payment result...</p>
        </div>
      </div>
    }>
      <MobileResultPageContent />
    </Suspense>
  );
} 