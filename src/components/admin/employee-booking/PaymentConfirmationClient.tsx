"use client";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  CreditCard,
  User,
  Star,
  Receipt,
  Zap,
  Shield,
  Award,
  Crown,
  Lock,
  Camera,
  Scan,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { PaymentMethodSelect } from "./PaymentMethodSelect";
import { BarcodeScanner } from "./BarcodeScanner";
import { useState } from "react";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
} from "@/api/types";
import type { BarcodeScanResult } from "@/api/modules/barcode";

interface PaymentConfirmationProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  loading: boolean;
  totalPrice: number;
  customerId: string;
  selectedPaymentMethod: string;
  getCinemaRoomName: (roomId: number) => string;
  onBack: () => void;
  onPayment: (customerId: string | null, paymentMethodId: string) => void;
  onCustomerIdChange: (customerId: string) => void;
  onPaymentMethodChange: (paymentMethodId: string) => void;
}

export default function PaymentConfirmationClient({
  customerId,
  selectedPaymentMethod,
  onCustomerIdChange,
  onPaymentMethodChange,
}: PaymentConfirmationProps) {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedUser, setScannedUser] = useState<
    BarcodeScanResult["user"] | null
  >(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const handleScanSuccess = (
    customerId: string,
    userInfo: BarcodeScanResult["user"]
  ) => {
    onCustomerIdChange(customerId);
    setScannedUser(userInfo);
    setScanError(null);
    setIsScannerOpen(false);
  };

  const handleScanError = (error: string) => {
    setScanError(error);
    setScannedUser(null);
  };

  return (
    <div className="relative">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-green-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <Card className="relative p-8 glass-effect border border-green-500/20 backdrop-blur-xl shadow-2xl shadow-green-500/10 rounded-3xl w-full max-w-none overflow-hidden animate-fade-in">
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
            <div className="flex items-center justify-center gap-3">
              <div className="flex items-center gap-2 glass-effect px-4 py-2 rounded-xl border border-green-500/30">
                <Receipt className="h-4 w-4 text-green-400" />
                <span className="text-green-300 text-sm font-medium">
                  Secure Checkout
                </span>
              </div>
              <div className="flex items-center gap-2 glass-effect px-4 py-2 rounded-xl border border-amber-500/30">
                <Shield className="h-4 w-4 text-amber-400" />
                <span className="text-amber-300 text-sm font-medium">
                  Protected
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* Enhanced Customer ID Section */}
          <Card className="p-6 glass-effect border border-purple-500/30 backdrop-blur-xl shadow-xl shadow-purple-500/10 rounded-2xl hover:glass-effect-strong transition-all duration-500 animate-slide-up animation-delay-400">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-600/20 to-purple-700/20 border border-purple-500/30 shadow-lg shadow-purple-500/25">
                  <User className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-purple-300 font-bold text-xl">
                    Member Benefits
                  </h3>
                  <p className="text-purple-200/80 text-sm">
                    Earn points and enjoy exclusive rewards
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-400 animate-pulse" />
                <Crown className="h-5 w-5 text-purple-400 animate-bounce-slow" />
              </div>
            </div>

            <div className="space-y-4">
              {/* Customer ID Input with Barcode Scanner */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Enter customer ID to earn member points and unlock rewards..."
                    value={customerId}
                    onChange={(e) => onCustomerIdChange(e.target.value)}
                    className="flex-1 glass-effect bg-gray-800/50 border-purple-500/30 text-white placeholder-gray-400 focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30 transition-all duration-300 py-3 text-lg rounded-xl"
                  />
                  <Button
                    onClick={() => setIsScannerOpen(true)}
                    className="px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-0"
                  >
                    <Camera className="h-5 w-5" />
                  </Button>
                </div>

                {/* Scan Status Display */}
                {scannedUser && (
                  <div className="glass-effect p-4 rounded-xl border border-green-500/30 bg-gradient-to-r from-green-500/10 to-emerald-600/10">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-500/20 rounded-lg">
                        <CheckCircle2 className="h-5 w-5 text-green-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-green-300 font-semibold">
                          Member Found!
                        </p>
                        <p className="text-green-200 text-sm">
                          {scannedUser.username || scannedUser.email}
                          {scannedUser.score &&
                            ` • ${scannedUser.score} points`}
                        </p>
                      </div>
                      <Award className="h-6 w-6 text-yellow-400 animate-pulse" />
                    </div>
                  </div>
                )}

                {scanError && (
                  <div className="glass-effect p-4 rounded-xl border border-red-500/30 bg-gradient-to-r from-red-500/10 to-red-600/10">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-500/20 rounded-lg">
                        <AlertCircle className="h-5 w-5 text-red-400" />
                      </div>
                      <div>
                        <p className="text-red-300 font-semibold">
                          Scan Failed
                        </p>
                        <p className="text-red-200 text-sm">{scanError}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Manual Entry Status */}
                {customerId && !scannedUser && !scanError && (
                  <div className="glass-effect p-4 rounded-xl border border-green-500/30 bg-gradient-to-r from-green-500/10 to-emerald-600/10">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-500/20 rounded-lg">
                        <Star className="h-5 w-5 text-green-400" />
                      </div>
                      <div>
                        <p className="text-green-300 font-semibold">
                          Member Benefits Active!
                        </p>
                        <p className="text-green-200 text-sm">
                          Customer ID: {customerId}
                        </p>
                      </div>
                      <Award className="h-6 w-6 text-yellow-400 animate-pulse ml-auto" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Enhanced Payment Method Selection */}
          <Card className="p-6 glass-effect border border-blue-500/30 backdrop-blur-xl shadow-xl shadow-blue-500/10 rounded-2xl hover:glass-effect-strong transition-all duration-500 animate-slide-up animation-delay-600">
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

            <div className="glass-effect p-4 rounded-xl border border-blue-500/20">
              <PaymentMethodSelect
                selectedPaymentMethod={selectedPaymentMethod}
                onPaymentMethodChange={onPaymentMethodChange}
              />
            </div>
          </Card>
          {/* Enhanced Security Notice */}
          <div className="glass-effect p-4 rounded-xl border border-green-500/20 bg-gradient-to-r from-green-500/10 to-emerald-600/10 animate-slide-up animation-delay-800">
            <div className="flex items-center justify-center gap-3 text-green-300">
              <Shield className="h-5 w-5 text-green-400" />
              <Lock className="h-4 w-4 text-green-400" />
              <span className="font-medium">
                Your booking information is secure and encrypted
              </span>
              <CheckCircle className="h-4 w-4 text-green-400" />
            </div>
          </div>
        </div>
      </Card>

      {/* Barcode Scanner Modal */}
      <BarcodeScanner
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
} 