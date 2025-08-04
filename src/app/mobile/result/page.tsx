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

interface PaymentResultData {
  status: "success" | "failure" | "pending";
  total?: number;
  paymentMethod?: string;
  message?: string;
}

export default function MobileResultPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [paymentData, setPaymentData] = useState<PaymentResultData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const status = searchParams.get("status") as "success" | "failure" | "pending";
    const total = searchParams.get("total");
    const paymentMethod = searchParams.get("paymentMethod");
    const message = searchParams.get("message");

    console.log("🔍 Debug Mobile Result URL Parameters:");
    console.log("Status:", status);
    console.log("Total:", total);
    console.log("PaymentMethod:", paymentMethod);
    console.log("Message:", message);

    if (status) {
      setPaymentData({
        status,
        total: total ? Number(total) : undefined,
        paymentMethod: paymentMethod || undefined,
        message: message ? decodeURIComponent(message) : undefined,
      });
    }
    
    setIsLoading(false);
  }, [searchParams]);

  const handleGoHome = () => {
    router.push('/');
  };

  const handleGoBack = () => {
    router.push('/mobile/movies');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-white">Processing payment result...</p>
        </div>
      </div>
    );
  }

  if (paymentData?.status === "success") {
    return (
      <div className="min-h-screen bg-black text-white">
        {/* Header */}
        <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
          <button
            onClick={handleGoBack}
            className="text-white hover:text-red-400 flex items-center gap-2"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">Back</span>
          </button>
          
          <h1 className="text-white font-bold text-lg">Payment Result</h1>
          
          <div className="w-20"></div>
        </div>

        <div className="pt-16 pb-6 px-4">
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500/20 to-green-700/20 rounded-full mb-6">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-green-700/10 rounded-full animate-ping"></div>
                <CheckCircle className="h-12 w-12 text-green-400 relative z-10" />
              </div>

              <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-green-400 to-green-600 bg-clip-text text-transparent">
                Payment Successful!
              </h1>

              <p className="text-gray-400 text-center leading-relaxed">
                Thank you for using our service. Your ticket has been confirmed and sent via email.
              </p>
            </div>

            <div className="bg-gradient-to-r from-green-500/10 to-green-700/10 border border-green-500/30 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <CreditCard className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-green-300 font-semibold mb-3">
                    Payment Details:
                  </h3>
                  <div className="space-y-2 text-sm">
                    {paymentData.paymentMethod && (
                      <div className="flex justify-between">
                        <span className="text-gray-300">Method:</span>
                        <span className="text-green-300 font-medium">
                          {paymentData.paymentMethod}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-300">Amount:</span>
                      <span className="text-green-300 font-medium">
                        {paymentData.total?.toLocaleString()} VND
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <button
                onClick={handleGoHome}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
              >
                <Home className="h-5 w-5 mr-2 inline" />
                Go to Homepage
              </button>
            </div>

            <div className="mt-8 p-4 bg-gray-700/30 rounded-lg border border-gray-600/30">
              <p className="text-xs text-gray-400 text-center">
                A confirmation email has been sent to your email address. Please check your inbox and spam folder.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (paymentData?.status === "failure") {
    return (
      <div className="min-h-screen bg-black text-white">
        {/* Header */}
        <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
          <button
            onClick={handleGoBack}
            className="text-white hover:text-red-400 flex items-center gap-2"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">Back</span>
          </button>
          
          <h1 className="text-white font-bold text-lg">Payment Result</h1>
          
          <div className="w-20"></div>
        </div>

        <div className="pt-16 pb-6 px-4">
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500/20 to-red-700/20 rounded-full mb-6">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-red-700/10 rounded-full animate-ping"></div>
                <XCircle className="h-12 w-12 text-red-400 relative z-10" />
              </div>

              <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
                Payment Failed
              </h1>

              <p className="text-gray-400 text-center leading-relaxed">
                {paymentData.message ||
                  "Sorry, your payment process could not be completed. Please try again or choose another payment method."}
              </p>
            </div>

            <div className="bg-gradient-to-r from-red-500/10 to-red-700/10 border border-red-500/30 rounded-xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-red-300 font-semibold mb-2">
                    Possible reasons:
                  </h3>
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

            <div className="space-y-4">
              <button
                onClick={handleGoBack}
                className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
              >
                <RefreshCw className="h-5 w-5 mr-2 inline" />
                Try Again
              </button>
              
              <button
                onClick={handleGoHome}
                className="w-full border border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:text-white py-4 rounded-xl transition-all duration-200"
              >
                <Home className="h-5 w-5 mr-2 inline" />
                Go to Homepage
              </button>
            </div>

            <div className="mt-8 p-4 bg-gray-700/30 rounded-lg border border-gray-600/30">
              <p className="text-xs text-gray-400 text-center">
                If the problem persists, please contact customer support:
                <br />
                <span className="text-blue-400">support@cinema.com</span> or
                <span className="text-blue-400"> 1900-1234</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
        <p className="text-white">Redirecting...</p>
      </div>
    </div>
  );
} 