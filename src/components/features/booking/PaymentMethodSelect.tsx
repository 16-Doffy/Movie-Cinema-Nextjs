"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronDown, Banknote, CreditCard } from "lucide-react";
import { PaymentMethod, ordersApi } from "@/api/modules/orders";
import Image from "next/image";
import { createPortal } from "react-dom";

interface PaymentMethodSelectProps {
  selectedPaymentMethod: string;
  onPaymentMethodChange: (paymentMethodId: string) => void;
}

export const PaymentMethodSelect = ({
  selectedPaymentMethod,
  onPaymentMethodChange,
}: PaymentMethodSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    
    // Load user payment methods (excludes cash)
    const loadPaymentMethods = async () => {
      try {
        const methods = await ordersApi.getUserPaymentMethods();
        setPaymentMethods(methods);
      } catch (error) {
        console.error('Failed to load payment methods:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadPaymentMethods();
  }, []);

  // Close dropdown when scrolling
  useEffect(() => {
    const handleScroll = () => {
      if (isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const updatePosition = () => {
        const rect = buttonRef.current?.getBoundingClientRect();
        if (rect) {
          setDropdownPosition({
            top: rect.bottom + 8,
            left: rect.left,
            width: rect.width,
          });
        }
      };

      updatePosition();
      
      // Update position on scroll and resize
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
      
      return () => {
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', updatePosition);
      };
    }
  }, [isOpen]);

  const selectedMethod = paymentMethods.find(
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
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 sm:p-4 bg-gradient-to-r from-gray-800/50 to-gray-700/50 border border-gray-600/50 rounded-lg text-white hover:border-blue-500/50 hover:bg-gray-700/70 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Selected Method Display */}
            {selectedMethod ? (
              <>
                <div className="flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 bg-white rounded-md p-1">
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
                      <Banknote className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                    ) : (
                      <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                    )}
                  </div>
                </div>
                <div className="text-left">
                  <p className="font-medium text-sm sm:text-base">{selectedMethod.name}</p>
                  <p className="text-xs text-gray-400 capitalize">
                    {selectedMethod.type} payment
                  </p>
                </div>
              </>
            ) : (
              <span className="text-gray-400 text-sm sm:text-base">Chọn phương thức thanh toán...</span>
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
      {isOpen && mounted && createPortal(
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setIsOpen(false)}
          />

          {/* Options List */}
          <div 
            className="fixed bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-600/50 rounded-lg shadow-2xl z-[9999] overflow-hidden"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
            }}
          >
            <div className="max-h-48 overflow-y-auto">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => handleMethodSelect(method)}
                  className={`w-full p-2.5 sm:p-3 text-left hover:bg-gray-700/50 transition-colors duration-150 border-b border-gray-700/30 last:border-b-0 ${
                    selectedPaymentMethod === method.id
                      ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                      : "text-white"
                  }`}
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* Payment Method Logo/Icon */}
                    <div className="flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 bg-white rounded-md p-1 flex-shrink-0">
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
        </>,
        document.body
      )}
    </div>
  );
}; 