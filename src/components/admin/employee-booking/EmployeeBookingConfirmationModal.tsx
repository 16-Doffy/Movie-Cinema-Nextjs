"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  CheckCircle,
  Printer,
  X,
  Film,
  MapPin,
  CreditCard,
  Receipt,
  QrCode,
  User,
  ShoppingBag,
} from "lucide-react";

interface EmployeeBookingConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: {
    id: string;
    total_prices: string;
    status: string;
    created_at: string;
    payment_method?: {
      name: string;
      type: string;
    };
    schedule?: {
      movie?: {
        name: string;
        duration: number;
      };
      show_time: string;
      cinema_room?: {
        name: string;
      };
    };
    seats?: Array<{
      seat_row: string;
      seat_column: string;
      audience_type: string;
      ticket_type?: {
        ticket_name: string;
        price: number;
      };
    }>;
    orderExtras?: Array<{
      product?: {
        name: string;
        type: string;
      };
      quantity: number;
      unit_price: string;
    }>;
    qr_code?: string;
    customer?: {
      username?: string;
      email?: string;
    };
    promotion?: {
      title: string;
      discount: number;
    };
  } | null;
  formatCurrency: (amount: string | number) => string;
  formatDate: (dateString: string) => string;
}

export function EmployeeBookingConfirmationModal({
  isOpen,
  onClose,
  orderData,
  formatCurrency,
  formatDate,
}: EmployeeBookingConfirmationModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Booking Receipt - ${orderData?.id}</title>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  margin: 0;
                  padding: 20px;
                  background: white;
                  color: black;
                }
                .receipt {
                  max-width: 400px;
                  margin: 0 auto;
                  border: 2px solid #000;
                  padding: 20px;
                }
                .header {
                  text-align: center;
                  border-bottom: 2px solid #000;
                  padding-bottom: 10px;
                  margin-bottom: 20px;
                }
                .title {
                  font-size: 24px;
                  font-weight: bold;
                  margin: 0;
                }
                .subtitle {
                  font-size: 14px;
                  margin: 5px 0;
                }
                .section {
                  margin: 15px 0;
                }
                .section-title {
                  font-size: 16px;
                  font-weight: bold;
                  border-bottom: 1px solid #000;
                  padding-bottom: 5px;
                  margin-bottom: 10px;
                }
                .info-row {
                  display: flex;
                  justify-content: space-between;
                  margin: 5px 0;
                  font-size: 14px;
                }
                .label {
                  font-weight: bold;
                }
                .value {
                  text-align: right;
                }
                .seats {
                  display: flex;
                  flex-wrap: wrap;
                  gap: 5px;
                  margin: 10px 0;
                }
                .seat {
                  background: #000;
                  color: white;
                  padding: 2px 8px;
                  border-radius: 4px;
                  font-size: 12px;
                }
                .total {
                  font-size: 18px;
                  font-weight: bold;
                  border-top: 2px solid #000;
                  padding-top: 10px;
                  margin-top: 15px;
                }
                .qr-code {
                  text-align: center;
                  margin: 20px 0;
                }
                .footer {
                  text-align: center;
                  margin-top: 20px;
                  font-size: 12px;
                  border-top: 1px solid #000;
                  padding-top: 10px;
                }
                @media print {
                  body { margin: 0; }
                  .receipt { border: none; }
                }
              </style>
            </head>
            <body>
              ${printRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  if (!isOpen || !orderData) return null;

  const isOnlinePayment = orderData.payment_method?.type !== "cash";
  const totalAmount = parseFloat(orderData.total_prices || "0");

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-card via-card to-card/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl max-w-4xl w-full mx-4 overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50 bg-gradient-to-r from-green-500/15 via-green-500/10 to-transparent">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-600/20 shadow-lg border border-green-500/30">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Booking Confirmed!
              </h2>
              <p className="text-sm text-muted-foreground font-medium">
                Order #{orderData.id} has been successfully processed
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-400 hover:text-blue-300 hover:bg-blue-500/30 transition-all duration-200 border border-blue-500/30"
              title="Print Receipt"
            >
              <Printer className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6" ref={printRef}>
          {/* Print-only header */}
          <div className="hidden print:block">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold">CINEMA BOOKING RECEIPT</h1>
              <p className="text-sm">Order #{orderData.id}</p>
              <p className="text-sm">{formatDate(orderData.created_at)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Booking Details */}
            <div className="space-y-6">
              {/* Movie & Schedule Info */}
              <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Film className="w-5 h-5 text-primary" /> Movie Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Movie
                    </span>
                    <span className="text-foreground font-bold">
                      {orderData.schedule?.movie?.name || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Duration
                    </span>
                    <span className="text-foreground font-bold">
                      {orderData.schedule?.movie?.duration || 0} min
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Show Time
                    </span>
                    <span className="text-foreground font-bold">
                      {orderData.schedule?.show_time
                        ? formatDate(orderData.schedule.show_time)
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Room
                    </span>
                    <span className="text-foreground font-bold">
                      {orderData.schedule?.cinema_room?.name || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              {orderData.customer && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" /> Customer Info
                  </h3>
                  <div className="space-y-3">
                    {orderData.customer.username && (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground font-medium">
                          Name
                        </span>
                        <span className="text-foreground font-bold">
                          {orderData.customer.username}
                        </span>
                      </div>
                    )}
                    {orderData.customer.email && (
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground font-medium">
                          Email
                        </span>
                        <span className="text-foreground font-bold">
                          {orderData.customer.email}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Seats */}
              {orderData.seats && orderData.seats.length > 0 && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" /> Seats
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {orderData.seats.map((seat, index) => (
                      <div
                        key={index}
                        className="px-3 py-1 bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/30 rounded-lg text-sm font-semibold text-primary"
                      >
                        {seat.seat_row}
                        {seat.seat_column} ({seat.audience_type})
                        {seat.ticket_type && (
                          <span className="ml-1 text-xs text-muted-foreground">
                            - {formatCurrency(seat.ticket_type.price)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Products */}
              {orderData.orderExtras && orderData.orderExtras.length > 0 && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-primary" /> Products
                  </h3>
                  <div className="space-y-3">
                    {orderData.orderExtras.map((extra, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center p-3 bg-muted/50 rounded-lg border border-border/50"
                      >
                        <div>
                          <p className="font-medium text-foreground">
                            {extra.product?.name || "Unknown Product"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {extra.quantity} ×{" "}
                            {formatCurrency(extra.unit_price)}
                          </p>
                        </div>
                        <span className="font-bold text-foreground">
                          {formatCurrency(
                            parseFloat(extra.unit_price || "0") * extra.quantity
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Payment & QR Code */}
            <div className="space-y-6">
              {/* Payment Info */}
              <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" /> Payment
                  Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Payment Method
                    </span>
                    <span className="text-foreground font-bold">
                      {orderData.payment_method?.name || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Status
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        orderData.status === "success"
                          ? "bg-green-500/20 text-green-400"
                          : orderData.status === "pending"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {orderData.status.toUpperCase()}
                    </span>
                  </div>
                  {orderData.promotion && (
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground font-medium">
                        Promotion Applied
                      </span>
                      <span className="text-foreground font-bold text-green-400">
                        {orderData.promotion.title} (-
                        {orderData.promotion.discount}%)
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-3 border-t border-border/50">
                    <span className="text-lg font-bold text-foreground">
                      Total Amount
                    </span>
                    <span className="text-2xl font-bold text-primary">
                      {formatCurrency(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code - Only for online payments */}
              {isOnlinePayment && orderData.qr_code && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-primary" /> QR Code
                  </h3>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-40 h-40 flex items-center justify-center bg-background rounded-xl shadow-lg border border-primary/20">
                      <Image
                        src={orderData.qr_code}
                        alt="QR Code"
                        width={160}
                        height={160}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground text-center">
                      Scan this QR code to verify your booking
                    </p>
                  </div>
                </div>
              )}

              {/* Order Summary */}
              <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-primary" /> Order Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Order ID
                    </span>
                    <span className="text-foreground font-bold">
                      #{orderData.id}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Booking Date
                    </span>
                    <span className="text-foreground font-bold">
                      {formatDate(orderData.created_at)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Tickets
                    </span>
                    <span className="text-foreground font-bold">
                      {orderData.seats?.length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Products
                    </span>
                    <span className="text-foreground font-bold">
                      {orderData.orderExtras?.length || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 p-4 bg-gradient-to-r from-primary/5 to-primary/0 rounded-xl border border-primary/10">
            <p className="text-center text-sm text-muted-foreground">
              Thank you for your booking! Please arrive 15 minutes before the
              show time.
              {isOnlinePayment &&
                orderData.qr_code &&
                " Don't forget to bring your QR code for verification."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
