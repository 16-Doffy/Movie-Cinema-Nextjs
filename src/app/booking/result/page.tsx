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
import PageLayout from "@/components/common/PageLayout";
import BackButton from "@/components/common/BackButton";
import { Button } from "@/components/ui/button";
import { getOrderByOrderId } from "@/api/modules/order";
import { useUserRole } from "@/hooks/use-user-role";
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

function BookingResultPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { role, isAdmin, isEmployee, isLoading: roleLoading } = useUserRole();
  const [paymentData, setPaymentData] = useState<PaymentResultData | null>(
    null
  );
  const [orderDetails, setOrderDetails] = useState<any>(null);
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
    console.log("🔐 Debug Authentication State:");
    console.log("All Cookies:", document.cookie);
    console.log("Access Token:", Cookies.get("accessToken"));
    console.log("Refresh Token:", Cookies.get("refreshToken"));
    console.log("User ID:", Cookies.get("userId"));
    console.log("Role:", role);
    console.log("Is Admin:", isAdmin);
    console.log("Is Employee:", isEmployee);

    // Safe parameter extraction with fallback
    let status: string | null = null;
    let orderId: string | null = null;
    let total: string | null = null;
    let paymentMethod: string | null = null;
    let transactionId: string | null = null;
    let message: string | null = null;
    let isAdminParam: string | null = null;

    try {
      if (searchParams) {
        status = searchParams.get("status");
        orderId = searchParams.get("orderId");
        total = searchParams.get("total");
        paymentMethod = searchParams.get("paymentMethod");
        transactionId = searchParams.get("transactionId");
        message = searchParams.get("message");
        isAdminParam = searchParams.get("isAdmin");
      } else {
        // Fallback to URLSearchParams for Vercel
        const urlParams = new URLSearchParams(window.location.search);
        status = urlParams.get("status");
        orderId = urlParams.get("orderId");
        total = urlParams.get("total");
        paymentMethod = urlParams.get("paymentMethod");
        transactionId = urlParams.get("transactionId");
        message = urlParams.get("message");
        isAdminParam = urlParams.get("isAdmin");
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
      isAdminParam = urlParams.get("isAdmin");
    }

    // Clean up status parameter (remove trailing spaces)
    if (status) {
      status = status.trim();
    }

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
        status: status as "success" | "failure" | "pending",
        orderId: orderId || undefined,
        total: total ? Number(total) : undefined,
        paymentMethod: paymentMethod || undefined,
        transactionId: transactionId || undefined,
        message: message ? decodeURIComponent(message) : undefined,
      });

      if (orderId && status === "success") {
        // Check authentication before fetching order details
        const token = Cookies.get("accessToken");
        console.log("🔐 Token for API call:", token ? "Found" : "Not found");
        
        if (!token) {
          console.log("⚠️ No token found in success case, redirecting to login");
          // Try to get from URL params if available
          const urlToken = searchParams?.get("token") || new URLSearchParams(window.location.search).get("token");
          if (urlToken) {
            console.log("🔐 Found token in URL, setting cookie");
            Cookies.set("accessToken", urlToken, { path: "/" });
          } else {
            router.push("/login-required");
            return;
          }
        }
        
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
            // Set default order details if API fails
            setOrderDetails({
              ticketId: orderId,
              movieName: "Movie information unavailable",
              showTime: "Showtime information unavailable", 
              theater: "Theater information unavailable",
              seats: ["Seat information unavailable"],
              price: paymentData?.total || 0,
            });
          })
          .finally(() => {
            setIsLoading(false);
          });
      } else {
        // For failure and pending cases, don't wait for API call
        console.log("✅ Setting loading to false for non-success case");
        setIsLoading(false);
      }
    } else {
      // Check if user is authenticated
      const token = Cookies.get("accessToken");
      console.log("🔐 Token check:", token ? "Token exists" : "No token found");
      
      if (!token) {
        console.log("⚠️ No token found, redirecting to login");
        router.push("/login");
        return;
      }
      
      // Redirect based on role - avoid infinite loop by going directly to home
      if (isAdmin || isEmployee) {
        router.push("/admin/employee-booking");
      } else {
        router.push("/"); // Go to home instead of /booking to avoid middleware redirect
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
      return "Back to Employee Booking";
    }
    return "Back to Homepage";
  };

  // Helper function to get appropriate home label based on role
  const getHomeLabel = () => {
    if (isAdmin || isEmployee) {
      return "Back to Admin Panel";
    }
    return "Go to Homepage";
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
          <p className="text-gray-400">Checking access permissions...</p>
        </div>
      </PageLayout>
    );
  }

  if (isLoading) {
    return (
      <PageLayout>
        <div className="w-full max-w-md mx-auto mt-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Processing payment result...</p>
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
                  {paymentData.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-gray-300">Transaction ID:</span>
                      <span className="text-green-300 font-medium">
                        {paymentData.transactionId}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-300">Amount:</span>
                    <span className="text-green-300 font-medium">
                      {price.toLocaleString()} VND
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {orderDetails && (
            <div className="bg-gray-700/30 border border-gray-600/30 rounded-xl p-6 mb-8">
              <h3 className="text-white font-semibold mb-3">Ticket Information:</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Movie:</span>
                  <span className="text-white">{orderDetails.movieName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Showtime:</span>
                  <span className="text-white">{orderDetails.showTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Theater:</span>
                  <span className="text-white">{orderDetails.theater}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Seats:</span>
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
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              View Ticket Details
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
              A confirmation email has been sent to your email address. Please check your inbox and spam folder.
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
              If the problem persists, please contact customer support:
              <br />
              <span className="text-blue-400">support@cinema.com</span> or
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
              Processing Payment
            </h1>

            <p className="text-gray-400 text-center leading-relaxed">
              Your transaction is being processed. Please wait a moment...
            </p>
          </div>

          <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-700/10 border border-yellow-500/30 rounded-xl p-6 mb-8">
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
          <p className="text-gray-400">Redirecting...</p>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="w-full max-w-md mx-auto mt-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Redirecting...</p>
      </div>
    </PageLayout>
  );
}

export default function BookingResultPage() {
  return (
    <Suspense fallback={
      <PageLayout>
        <div className="w-full max-w-md mx-auto mt-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </PageLayout>
    }>
      <BookingResultPageContent />
    </Suspense>
  );
}
