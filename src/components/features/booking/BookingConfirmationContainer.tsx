"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, DollarSign, User } from "lucide-react";
import { PaymentMethodSelect } from "./PaymentMethodSelect";

interface BookingConfirmationContainerProps {
  customerId: string;
  setCustomerId: (id: string) => void;
  selectedPaymentMethod: string;
  setSelectedPaymentMethod: (method: string) => void;
  onConfirm: () => void;
  onBack: () => void;
  selectedPromotion?: any;
  onPromotionSelect?: (promotion: any) => void;
}

export function BookingConfirmationContainer({
  customerId,
  setCustomerId,
  selectedPaymentMethod,
  setSelectedPaymentMethod,
  onConfirm,
  onBack,
  selectedPromotion,
  onPromotionSelect,
}: BookingConfirmationContainerProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirm = async () => {
    setIsProcessing(true);
    try {
      await onConfirm();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Payment Confirmation</h2>
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
      </div>

      <div className="grid grid-cols-1ap-6">
        {/* Payment Method */}
        <Card className="bg-gray-800/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PaymentMethodSelect
              selectedPaymentMethod={selectedPaymentMethod}
              onPaymentMethodChange={setSelectedPaymentMethod}
            />
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleConfirm}
          disabled={isProcessing}
          className="px-8 py-2"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Processing...
            </>
          ) : (
            "Confirm Payment"
          )}
        </Button>
      </div>
    </div>
  );
} 