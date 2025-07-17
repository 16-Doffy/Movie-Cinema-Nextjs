"use client";

import { useState } from "react";
import { ChevronDown, Banknote, CreditCard } from "lucide-react";
import { PAYMENT_METHODS, PaymentMethod } from "@/api/modules/orders";
import Image from "next/image";

interface PaymentMethodSelectProps {
  selectedPaymentMethod: string;
  onPaymentMethodChange: (paymentMethodId: string) => void;
}

export const PaymentMethodSelect = ({
  selectedPaymentMethod,
  onPaymentMethodChange,
}: PaymentMethodSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedMethod = PAYMENT_METHODS.find(
    (method) => method.id === selectedPaymentMethod
  );

  const handleMethodSelect = (method: PaymentMethod) => {
    onPaymentMethodChange(method.id);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Select Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 bg-gray-800/50 border border-gray-600 rounded-lg text-white hover:border-blue-500 hover:bg-gray-700/50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Selected Method Display */}
            {selectedMethod ? (
              <>
                <div className="flex items-center justify-center w-8 h-8 bg-white rounded-md p-1">
                  {selectedMethod.logo ? (
                    <Image
                      src={selectedMethod.logo}
                      alt={selectedMethod.name}
                      className="w-full h-full object-contain"
                      width={32}
                      height={10}
                      onError={(e) => {
                        // Fallback to icon if image fails to load
                        e.currentTarget.style.display = "none";
                        e.currentTarget.nextElementSibling?.classList.remove(
                          "hidden"
                        );
                      }}
                    />
                  ) : null}
                  <div className={`${selectedMethod.logo ? "hidden" : ""}`}>
                    {selectedMethod.type === "cash" ? (
                      <Banknote className="w-5 h-5 text-gray-600" />
                    ) : (
                      <CreditCard className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                </div>
                <div className="text-left">
                  <p className="font-medium">{selectedMethod.name}</p>
                  <p className="text-xs text-gray-400 capitalize">
                    {selectedMethod.type} payment
                  </p>
                </div>
              </>
            ) : (
              <span className="text-gray-400">Chọn phương thức thanh toán...</span>
            )}
          </div>
          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {/* Dropdown Options */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-50"
            onClick={() => setIsOpen(false)}
          />

          {/* Options List */}
          <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-600 rounded-lg shadow-2xl z-50 overflow-hidden">
            <div className="max-h-64 overflow-y-auto">
              {PAYMENT_METHODS.filter((method) => method.type !== "cash").map((method) => (
                <button
                  key={method.id}
                  onClick={() => handleMethodSelect(method)}
                  className={`w-full p-3 text-left hover:bg-gray-700/50 transition-colors duration-150 border-b border-gray-700/50 last:border-b-0 ${
                    selectedPaymentMethod === method.id
                      ? "bg-blue-500/20 text-blue-300"
                      : "text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Payment Method Logo/Icon */}
                    <div className="flex items-center justify-center w-8 h-8 bg-white rounded-md p-1 flex-shrink-0">
                      {method.logo ? (
                        <Image
                          src={method.logo}
                          alt={method.name}
                          className="w-full h-full object-contain"
                          width={32}
                          height={10}
                          onError={(e) => {
                            // Fallback to icon if image fails to load
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextElementSibling?.classList.remove(
                              "hidden"
                            );
                          }}
                        />
                      ) : null}
                      <div className={`${method.logo ? "hidden" : ""}`}>
                        {method.type === "cash" ? (
                          <Banknote className="w-5 h-5 text-gray-600" />
                        ) : (
                          <CreditCard className="w-5 h-5 text-gray-600" />
                        )}
                      </div>
                    </div>

                    {/* Payment Method Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{method.name}</p>
                      <p className="text-xs text-gray-400 capitalize">
                        {method.type} payment
                        {method.type === "online" && (
                          <span className="ml-1 text-green-400">• Tức thì</span>
                        )}
                      </p>
                    </div>

                    {/* Selected Indicator */}
                    {selectedPaymentMethod === method.id && (
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}; 