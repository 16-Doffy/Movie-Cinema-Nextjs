"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, DollarSign, User } from "lucide-react";

interface BookingConfirmationContainerProps {
  customerId: string;
  setCustomerId: (id: string) => void;
  selectedPaymentMethod: string;
  setSelectedPaymentMethod: (method: string) => void;
  onConfirm: () => void;
  onBack: () => void;
}

export function BookingConfirmationContainer({
  customerId,
  setCustomerId,
  selectedPaymentMethod,
  setSelectedPaymentMethod,
  onConfirm,
  onBack,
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
        <h2 className="text-2xl font-bold text-white">Xác Nhận Thanh Toán</h2>
        <Button variant="outline" onClick={onBack}>
          Quay lại
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Information */}
        <Card className="bg-gray-800/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <User className="w-5 h-5" />
              Thông Tin Khách Hàng
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customerId" className="text-gray-300">
                Mã Khách Hàng (Tùy chọn)
              </Label>
              <Input
                id="customerId"
                type="text"
                placeholder="Nhập mã khách hàng để tích điểm"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
              />
              <p className="text-xs text-gray-400">
                Để trống nếu không có mã khách hàng
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card className="bg-gray-800/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Phương Thức Thanh Toán
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="cash"
                  value="1"
                  checked={selectedPaymentMethod === "1"}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  className="text-blue-600"
                />
                <Label htmlFor="cash" className="text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Tiền mặt
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="online"
                  value="2"
                  checked={selectedPaymentMethod === "2"}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                  className="text-blue-600"
                />
                <Label htmlFor="online" className="text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Thanh toán online
                </Label>
              </div>
            </div>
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
              Đang xử lý...
            </>
          ) : (
            "Xác Nhận Thanh Toán"
          )}
        </Button>
      </div>
    </div>
  );
} 