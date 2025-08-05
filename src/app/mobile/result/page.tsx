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
    // Check if we're in browser environment
    if (typeof window === "undefined") return;

    // Restore authentication state if returning from payment gateway
    const savedAuthState = localStorage.getItem("payment_auth_state");
    if (savedAuthState) {
      try {
        const authState = JSON.parse(savedAuthState);
        const now = Date.now();
        const timeDiff = now - authState.timestamp;
        
        // Only restore if auth state is less than 30 minutes old
        if (timeDiff < 30 * 60 * 1000) {
          console.log("🔐 Restoring authentication state from payment gateway");
          
          if (authState.accessToken) {
            Cookies.set("accessToken", authState.accessToken, { path: "/" });
          }
          if (authState.refreshToken) {
            Cookies.set("refreshToken", authState.refreshToken, { path: "/" });
          }
          if (authState.userId) {
            Cookies.set("userId", authState.userId, { path: "/" });
          }
          
          // Clear the saved auth state after restoring
          localStorage.removeItem("payment_auth_state");
        } else {
          console.log("⚠️ Saved auth state is too old, clearing");
          localStorage.removeItem("payment_auth_state");
        }
      } catch (error) {
        console.error("Error restoring auth state:", error);
        localStorage.removeItem("payment_auth_state");
      }
    }

    // Debug authentication state
    console.log("🔐 Mobile Result - Debug Authentication State:");
    console.log("All Cookies:", document.cookie);
    console.log("Access Token:", Cookies.get("accessToken"));
    console.log("Refresh Token:", Cookies.get("refreshToken"));
    console.log("User ID:", Cookies.get("userId"));

    // Safe parameter extraction with fallback
    let status: string | null = null;
    let orderId: string | null = null;
    let total: string | null = null;
    let paymentMethod: string | null = null;
    let transactionId: string | null = null;
    let message: string | null = null;

    try {
      if (searchParams) {
        status = searchParams.get("status");
        orderId = searchParams.get("orderId");
        total = searchParams.get("total");
        paymentMethod = searchParams.get("paymentMethod");
        transactionId = searchParams.get("transactionId");
        message = searchParams.get("message");
      } else {
        // Fallback to URLSearchParams for Vercel
        const urlParams = new URLSearchParams(window.location.search);
        status = urlParams.get("status");
        orderId = urlParams.get("orderId");
        total = urlParams.get("total");
        paymentMethod = urlParams.get("paymentMethod");
        transactionId = urlParams.get("transactionId");
        message = urlParams.get("message");
      }
    } catch (error) {
      console.error("Error parsing search params:", error);
      // Final fallback
      const urlParams = new URLSearchParams(window.location.search);
      status = urlParams.get("status");
      orderId = urlParams.get("orderId");
      total = urlParams.get("total");
      paymentMethod = urlParams.get("paymentMethod");
      transactionId = urlParams.get("transactionId");
      message = urlParams.get("message");
    }

    // Clean up status parameter (remove trailing spaces)
    if (status) {
      status = status.trim();
    }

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
        status: status as "success" | "failure" | "pending",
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

    console.log("✅ Setting loading to false for mobile");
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
            ) : paymentData.status === "pending" ? (
              <div className="w-24 h-24 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <RefreshCw className="h-12 w-12 text-yellow-500 animate-spin" />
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
              {paymentData.status === "success" 
                ? "Payment Successful!" 
                : paymentData.status === "pending"
                ? "Processing Payment"
                : "Payment Failed"
              }
            </h2>
            <p className="text-gray-400">
              {paymentData.status === "success" 
                ? "Your booking has been confirmed. You will receive a confirmation email shortly."
                : paymentData.status === "pending"
                ? "Your transaction is being processed. Please wait a moment..."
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

          {/* Pending Status Details */}
          {paymentData.status === "pending" && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-yellow-300 font-semibold mb-2">Note:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Transaction may take a few minutes to complete</li>
                    <li>• Please do not close the browser</li>
                    <li>• Check email for final result</li>
                    <li>• Contact support if waiting too long</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Failure Status Details */}
          {paymentData.status === "failure" && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-red-300 font-semibold mb-2">Possible reasons:</h3>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Incorrect card information</li>
                    <li>• Insufficient account balance</li>
                    <li>• Unstable network connection</li>
                    <li>• Payment system temporarily faulty</li>
                    <li>• Transaction canceled by user</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-4">
            {paymentData.status === "success" && paymentData.orderId && (
              <button
                onClick={handleViewTicket}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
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

          {/* Additional Info */}
          {paymentData.status === "success" && (
            <div className="mt-6 p-4 bg-gray-800/30 rounded-lg border border-gray-700/30">
              <p className="text-xs text-gray-400 text-center">
                A confirmation email has been sent to your email address. Please check your inbox and spam folder.
              </p>
            </div>
          )}

          {paymentData.status === "failure" && (
            <div className="mt-6 p-4 bg-gray-800/30 rounded-lg border border-gray-700/30">
              <p className="text-xs text-gray-400 text-center">
                If the problem persists, please contact customer support:
                <br />
                <span className="text-blue-400">support@cinema.com</span> or
                <span className="text-blue-400"> 1900-1234</span>
              </p>
            </div>
          )}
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