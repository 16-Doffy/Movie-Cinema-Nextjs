"use client";

import React, { useRef, useEffect } from "react";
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
import { printTwoVersions, BillPrintData } from "@/utils/printUtils";

interface EmployeeBookingConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Array<{
    id: string | number;
    name: string;
    type: "ticket" | "product";
    price: number;
    quantity: number;
    audience_type?: string;
    seat_row?: string;
    seat_column?: string;
  }>;
  selectedSchedule: {
    id: number;
    start_movie_time: string;
    end_movie_time: string;
    movie: {
      name: string;
      duration: number;
    };
    cinemaRoom: {
      name: string;
    };
  } | null;
  selectedMovie: {
    id: number;
    name: string;
    duration: number;
  } | null;
  totalPrice: number;
  customerId?: string;
  selectedPaymentMethod?: string;
  selectedPromotion?: {
    title: string;
    discount: string | number;
    promotionType?: {
      type: string;
    } | null;
  } | null;
  formatCurrency: (amount: string | number) => string;
  formatDate: (dateString: string) => string;
  isRepaymentMode?: boolean;
  originalTicketTotal?: string;
  orderDetails?: Array<{
    seat: {
      id: string;
      seat_row: string;
      seat_column: string;
    };
    ticketType: {
      audience_type: string;
      ticket_name: string;
    };
  }>;
}

export function EmployeeBookingConfirmationModal({
  isOpen,
  onClose,
  cart,
  selectedSchedule,
  selectedMovie,
  totalPrice,
  customerId,
  selectedPaymentMethod,
  selectedPromotion,
  formatCurrency,
  formatDate,
  isRepaymentMode = false,
  originalTicketTotal,
  orderDetails,
}: EmployeeBookingConfirmationModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  // Auto-print 2 versions of the bill when modal opens
  useEffect(() => {
    if (isOpen && cart && selectedSchedule && selectedMovie) {
      // Extract products from cart
      const products = cart.filter((item) => item.type === "product");

      let seats;
      if (isRepaymentMode && orderDetails && originalTicketTotal) {
        const originalTicketTotalNum = parseFloat(originalTicketTotal);
        const numberOfTickets = orderDetails.length;
        const pricePerTicket = Math.round(
          originalTicketTotalNum / numberOfTickets
        );

        seats = orderDetails.map((detail) => ({
          seatRow: detail.seat.seat_row,
          seatColumn: detail.seat.seat_column,
          audienceType: detail.ticketType.audience_type || "Standard",
          price: pricePerTicket,
        }));
      } else {
        const tickets = cart.filter((item) => item.type === "ticket");
        seats = tickets.map((ticket) => {
          const seatPart = ticket.name.split(" - ")[0];
          const seatMatch = seatPart.match(/^([A-Z]+)(\d+)$/);
          const seatRow = seatMatch ? seatMatch[1] : "N/A";
          const seatColumn = seatMatch ? seatMatch[2] : "N/A";

          return {
            seatRow,
            seatColumn,
            audienceType: ticket.audience_type || "Standard",
            price: ticket.price,
          };
        });
      }

      const billData: BillPrintData = {
        orderId: `ORDER_${Date.now()}`,
        totalPrice: formatCurrency(totalPrice),
        paymentMethod:
          selectedPaymentMethod === "1" ? "Cash" : "Online Payment",
        customerId,
        movieName: selectedMovie.name,
        showTime: selectedSchedule.start_movie_time,
        theater: `Room ${selectedSchedule.cinemaRoom.name || "Unknown"}`,
        seats,
        products:
          products.length > 0
            ? products.map((product) => ({
                name: product.name,
                quantity: product.quantity,
                unitPrice: product.price,
              }))
            : undefined,
        promotion: selectedPromotion
          ? {
              title: selectedPromotion.title,
              discount:
                typeof selectedPromotion.discount === "string"
                  ? parseFloat(selectedPromotion.discount)
                  : selectedPromotion.discount,
            }
          : undefined,
        bookingDate: new Date().toISOString(),
      };

      // Trigger auto-print of 2 versions
      printTwoVersions(billData);
    }
  }, [
    isOpen,
    cart,
    selectedSchedule,
    selectedMovie,
    totalPrice,
    customerId,
    selectedPaymentMethod,
    selectedPromotion,
    formatCurrency,
    isRepaymentMode,
    originalTicketTotal,
    orderDetails,
  ]);

  const handlePrint = () => {
    console.log({ cart, selectedSchedule, selectedMovie, totalPrice });
    if (printRef.current) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Booking Receipt - ${new Date().toLocaleDateString()}</title>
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

  if (!isOpen || !cart) return null;

  // Extract tickets and products from cart
  const tickets = cart.filter((item) => item.type === "ticket");
  const products = cart.filter((item) => item.type === "product");

  // Determine payment method info
  const isOnlinePayment = selectedPaymentMethod !== "1"; // "1" is typically cash
  const paymentMethodName =
    selectedPaymentMethod === "1" ? "Cash" : "Online Payment";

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
                Booking completed successfully -{" "}
                {formatDate(new Date().toISOString())}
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
              onClick={() => {
                // Trigger auto-print again
                if (cart && selectedSchedule && selectedMovie) {
                  const tickets = cart.filter((item) => item.type === "ticket");
                  const products = cart.filter(
                    (item) => item.type === "product"
                  );

                  const seats = tickets.map((ticket) => {
                    const seatPart = ticket.name.split(" - ")[0];
                    const seatMatch = seatPart.match(/^([A-Z]+)(\d+)$/);
                    const seatRow = seatMatch ? seatMatch[1] : "N/A";
                    const seatColumn = seatMatch ? seatMatch[2] : "N/A";

                    return {
                      seatRow,
                      seatColumn,
                      audienceType: ticket.audience_type || "Standard",
                      price: ticket.price,
                    };
                  });

                  const billData: BillPrintData = {
                    orderId: `ORDER_${Date.now()}`,
                    totalPrice: formatCurrency(totalPrice),
                    paymentMethod:
                      selectedPaymentMethod === "1" ? "Cash" : "Online Payment",
                    customerId,
                    movieName: selectedMovie.name,
                    showTime: selectedSchedule.start_movie_time,
                    theater: `Room ${
                      selectedSchedule.cinemaRoom.name || "Unknown"
                    }`,
                    seats,
                    products:
                      products.length > 0
                        ? products.map((product) => ({
                            name: product.name,
                            quantity: product.quantity,
                            unitPrice: product.price,
                          }))
                        : undefined,
                    promotion: selectedPromotion
                      ? {
                          title: selectedPromotion.title,
                          discount:
                            typeof selectedPromotion.discount === "string"
                              ? parseFloat(selectedPromotion.discount)
                              : selectedPromotion.discount,
                        }
                      : undefined,
                    bookingDate: new Date().toISOString(),
                  };

                  printTwoVersions(billData);
                }
              }}
              className="p-2 rounded-lg bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-400 hover:text-green-300 hover:bg-green-500/30 transition-all duration-200 border border-green-500/30"
              title="Print 2 Versions"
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
              <p className="text-sm">Booking Receipt</p>
              <p className="text-sm">{formatDate(new Date().toISOString())}</p>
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
                      {selectedMovie?.name ||
                        selectedSchedule?.movie?.name ||
                        "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Duration
                    </span>
                    <span className="text-foreground font-bold">
                      {selectedMovie?.duration ||
                        selectedSchedule?.movie?.duration ||
                        0}{" "}
                      min
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Show Time
                    </span>
                    <span className="text-foreground font-bold">
                      {selectedSchedule?.start_movie_time
                        ? formatDate(selectedSchedule.start_movie_time)
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Room
                    </span>
                    <span className="text-foreground font-bold">
                      {selectedSchedule?.cinemaRoom?.name || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              {customerId && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" /> Customer Info
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground font-medium">
                        Customer ID
                      </span>
                      <span className="text-foreground font-bold">
                        {customerId}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Seats */}
              {tickets && tickets.length > 0 && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" /> Seats
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {tickets.map((ticket, index) => {
                      // Parse seat information from name format: "A5 - Standard"
                      const seatPart = ticket.name.split(" - ")[0]; // Get "A5" part
                      const seatMatch = seatPart.match(/^([A-Z]+)(\d+)$/); // Match letter(s) and number(s)
                      const seatRow = seatMatch ? seatMatch[1] : "N/A";
                      const seatColumn = seatMatch ? seatMatch[2] : "N/A";

                      return (
                        <div
                          key={index}
                          className="px-3 py-1 bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/30 rounded-lg text-sm font-semibold text-primary"
                        >
                          {seatRow}
                          {seatColumn} ({ticket.audience_type || "Standard"})
                          <span className="ml-1 text-xs text-muted-foreground">
                            - {formatCurrency(ticket.price)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Products */}
              {products && products.length > 0 && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-primary" /> Products
                  </h3>
                  <div className="space-y-3">
                    {products.map((product, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center p-3 bg-muted/50 rounded-lg border border-border/50"
                      >
                        <div>
                          <p className="font-medium text-foreground">
                            {product.name || "Unknown Product"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {product.quantity || 0} ×{" "}
                            {formatCurrency(product.price || 0)}
                          </p>
                        </div>
                        <span className="font-bold text-foreground">
                          {formatCurrency(
                            (product.price || 0) * (product.quantity || 0)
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
                      {paymentMethodName}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Status
                    </span>
                    <span className="px-3 py-1 rounded-full text-sm font-semibold bg-green-500/20 text-green-400">
                      COMPLETED
                    </span>
                  </div>
                  {selectedPromotion && selectedPromotion.title && (
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground font-medium">
                        Promotion Applied
                      </span>
                      <span className="font-bold text-green-400">
                        {selectedPromotion.title || "Discount"} (-
                        {selectedPromotion.discount &&
                          selectedPromotion.promotionType?.type ===
                            "percentage" &&
                          `${selectedPromotion.discount}%`}
                        {selectedPromotion.discount &&
                          selectedPromotion.promotionType?.type === "amount" &&
                          `${selectedPromotion.discount} VND`}
                        {selectedPromotion.discount &&
                          !selectedPromotion.promotionType?.type &&
                          selectedPromotion.discount}
                        )
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-3 border-t border-border/50">
                    <span className="text-lg font-bold text-foreground">
                      Total Amount
                    </span>
                    <span className="text-2xl font-bold text-primary">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code section removed for cart-based confirmation */}

              {/* Order Summary */}
              <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-primary" /> Order Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Booking Reference
                    </span>
                    <span className="text-foreground font-bold">
                      #{new Date().getTime().toString().slice(-6)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Booking Date
                    </span>
                    <span className="text-foreground font-bold">
                      {formatDate(new Date().toISOString())}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Tickets
                    </span>
                    <span className="text-foreground font-bold">
                      {tickets?.length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">
                      Products
                    </span>
                    <span className="text-foreground font-bold">
                      {products?.length || 0}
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
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
