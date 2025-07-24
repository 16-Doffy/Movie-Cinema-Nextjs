"use client";

import { Card } from "@/components/ui/card";

import { CheckCircle, CreditCard, Zap, Lock } from "lucide-react";
import { PaymentMethodSelect } from "./PaymentMethodSelect";
import { MemberBenefits } from "./MemberBenefits";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
  Promotion,
} from "@/api/types";

interface PaymentConfirmationProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  loading: boolean;
  totalPrice: number;
  customerId: string;
  selectedPaymentMethod: string;
  selectedPromotion: Promotion | null;
  getCinemaRoomName: (roomId: number) => string;
  onBack: () => void;
  onPayment: (customerId: string | null, paymentMethodId: string) => void;
  onCustomerIdChange: (customerId: string) => void;
  onPaymentMethodChange: (paymentMethodId: string) => void;
  onPromotionSelect: (promotion: Promotion | null) => void;
}

export default function PaymentConfirmationClient({
  customerId,
  selectedPaymentMethod,
  selectedPromotion,
  onCustomerIdChange,
  onPaymentMethodChange,
  onPromotionSelect,
}: PaymentConfirmationProps) {
  // Remove the states that are now handled by MemberBenefits component

  return (
    <div className="relative">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-green-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <Card className="relative p-8  border border-green-500/20 backdrop-blur-xl shadow-2xl shadow-green-500/10 rounded-3xl w-full max-w-none overflow-visible animate-fade-in">
        {/* Enhanced Header with Advanced Animation */}
        <div className="relative text-center mb-10">
          <div className="relative z-10">
            <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500/30 to-emerald-600/30 rounded-full mb-6 animate-bounce-slow border border-green-400/40 shadow-2xl shadow-green-500/25">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-600/20 rounded-full animate-ping"></div>
              <div className="absolute inset-2 bg-gradient-to-br from-green-400/30 to-emerald-500/30 rounded-full animate-pulse"></div>
              <CheckCircle className="h-10 w-10 text-green-400 relative z-10 drop-shadow-lg" />
            </div>

            <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-white via-green-100 to-emerald-200 bg-clip-text text-transparent">
              Payment Confirmation
            </h2>
          </div>
        </div>

        <div className="space-y-8 overflow-visible">
          {/* Member Benefits Section */}
          <MemberBenefits
            customerId={customerId}
            onCustomerIdChange={onCustomerIdChange}
            onPromotionSelect={onPromotionSelect}
            selectedPromotion={selectedPromotion}
          />

          {/* Enhanced Payment Method Selection */}
          <Card className="p-6  border border-blue-500/30 backdrop-blur-xl shadow-xl shadow-blue-500/10 rounded-2xl hover:-strong transition-all duration-500 animate-slide-up animation-delay-600 overflow-visible">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600/20 to-blue-700/20 border border-blue-500/30 shadow-lg shadow-blue-500/25">
                  <CreditCard className="h-6 w-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-blue-300 font-bold text-xl">
                    Payment Method
                  </h3>
                  <p className="text-blue-200/80 text-sm">
                    Secure and fast payment processing
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-blue-400 animate-pulse" />
                <Lock className="h-5 w-5 text-green-400" />
              </div>
            </div>

            <div className=" p-5 rounded-xl border border-blue-500/20 overflow-visible">
              <PaymentMethodSelect
                selectedPaymentMethod={selectedPaymentMethod}
                onPaymentMethodChange={onPaymentMethodChange}
              />
            </div>
          </Card>
        </div>
      </Card>
    </div>
  );
}
