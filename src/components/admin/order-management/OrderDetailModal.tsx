import React from "react";
import {
  X,
  User,
  Calendar,
  CreditCard,
  Film,
  MapPin,
  Ticket,
  ShoppingBag,
  Tag,
  QrCode,
  Receipt,
} from "lucide-react";
import { EnhancedOrder } from "@/api/modules/orders";
import Image from "next/image";

interface OrderDetailModalProps {
  isOpen: boolean;
  order: EnhancedOrder | null;
  onClose: () => void;
  onRepayOrder?: (order: EnhancedOrder) => void;
  getStatusColor: (status: string) => string;
  formatCurrency: (amount: string | number) => string;
  formatDate: (dateString: string) => string;
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  order,
  onClose,
  onRepayOrder,
  getStatusColor,
  formatCurrency,
  formatDate,
}) => {
  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between p-8 border-b border-border bg-gradient-to-r from-primary/10 to-transparent">
          <div className="flex items-center gap-3">
            <Receipt className="w-7 h-7 text-blue-500" />
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Order #{order.id}
              </h2>
              <p className="text-base text-muted-foreground">
                Order Details and Information
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close order details"
            className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-muted-foreground hover:text-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Order Summary */}
            <div className="space-y-6">
              {/* Order Status */}
              <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                <h3 className="text-lg font-semibold text-foreground mb-3">
                  Order Status
                </h3>
                <div className="flex items-center justify-between">
                  <span
                    className={`px-4 py-1 rounded-full text-base font-semibold border ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {order.status.toUpperCase()}
                  </span>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-blue-400">
                      {formatCurrency(order.total_prices)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(order.order_date)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Customer Information */}
              <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <User className="w-5 h-5" /> Customer Information
                </h3>
                <div className="space-y-2">
                  {order.user.role === 2 || order.user.role === 3 ? (
                    <>
                      <p className="text-foreground">
                        Booked for
                        <span className="text-blue-400">
                          {" "}
                          {order.customer_id || "Walk-in Customer"}
                        </span>
                      </p>

                      <p className=" text-gray-400">
                        <span className="font-medium">Staff :</span>{" "}
                        {order.user?.username || "Unknown"}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-foreground">
                        <span className="font-medium">Username:</span>{" "}
                        {order.user?.username || "Unknown"}
                      </p>
                      <p className="text-foreground">
                        <span className="font-medium">Email:</span>{" "}
                        {order.user?.email || "N/A"}
                      </p>
                      <p className="text-foreground">
                        <span className="font-medium">User ID:</span>{" "}
                        {order.user?.id || "N/A"}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Payment Information */}
              <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <CreditCard className="w-5 h-5" /> Payment Information
                </h3>
                <div className="space-y-2">
                  <p className="text-foreground flex items-center gap-2">
                    <span className="font-medium">Method:</span>{" "}
                    {order.transaction?.PaymentMethod?.method_name || "Unknown"}
                  </p>
                  {order.transaction && (
                    <>
                      <p className="text-foreground">
                        <span className="font-medium">Transaction Code:</span>{" "}
                        <span className="font-mono text-sm break-all">
                          {order.transaction.transaction_code || "N/A"}
                        </span>
                      </p>
                      <p className="text-foreground">
                        <span className="font-medium">Transaction Date:</span>{" "}
                        {order.transaction.transaction_date
                          ? formatDate(order.transaction.transaction_date)
                          : "N/A"}
                      </p>
                      <p className="text-foreground">
                        <span className="font-medium">Status:</span>{" "}
                        <span
                          className={`font-semibold ${
                            order.transaction.status?.toUpperCase() === "FAILED"
                              ? "text-red-400"
                              : order.transaction.status?.toUpperCase() ===
                                "SUCCESS"
                              ? "text-green-400"
                              : "text-yellow-400"
                          }`}
                        >
                          {order.transaction.status || "N/A"}
                        </span>
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Promotion Information */}
              {order.promotion && (
                <div className="glass-effect border border-green-500/30 shadow-md bg-gradient-to-br from-green-500/10 to-green-500/5 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-green-400 mb-3 flex items-center gap-2">
                    <Tag className="w-5 h-5" /> Promotion Applied
                  </h3>
                  <div className="space-y-2">
                    <p className="text-green-300">
                      <span className="font-medium">
                        {order.promotion.id}
                        {order.user.role === 1 ? " (Staff)" : ""}
                      </span>{" "}
                      {order.promotion.title}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Order Details */}
            <div className="space-y-6">
              {/* Cinema & Movie */}
              <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Film className="w-5 h-5" /> Cinema & Movie
                </h3>
                <div className="mb-4 p-3 bg-muted rounded-md">
                  <p className="font-medium text-foreground">
                    {order.movie?.name || "Unknown Movie"}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <MapPin className="w-4 h-4" />
                    {order.cinemaroom?.name || "Unknown Cinema Room"}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {order.schedule?.start_time &&
                      formatDate(order.schedule?.start_time)}{" "}
                    -{" "}
                    {order.schedule?.end_time &&
                      formatDate(order.schedule?.end_time)}
                  </div>
                </div>
                {/* Seats */}
                <div className="space-y-2">
                  <h4 className="font-medium text-foreground">Seats:</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {order.orderDetails.map((detail, index) => (
                      <div
                        key={index}
                        className="bg-muted p-2 rounded-md border border-border"
                      >
                        <div className="flex items-center gap-2">
                          <Ticket className="w-4 h-4 text-blue-500" />
                          <span className="font-medium text-foreground">
                            {detail.seat?.seat_row}
                            {detail.seat?.seat_column}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {detail.ticketType?.ticket_name} -{" "}
                          {formatCurrency(detail.total_each_ticket || "0")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Products */}
              {order.orderExtras && order.orderExtras.length > 0 && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl">
                  <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5" /> Products
                  </h3>
                  <div className="space-y-2">
                    {order.orderExtras.map((extra, index) => (
                      <div
                        key={index}
                        className="bg-muted p-3 rounded-md border border-border flex items-center justify-between"
                      >
                        <div>
                          <p className="font-medium text-foreground">
                            {extra.product?.name || "Unknown Product"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {extra.product?.type} - Qty: {extra.quantity}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Status: {extra.status}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-foreground">
                            {formatCurrency(
                              parseFloat(extra.unit_price || "0") *
                                extra.quantity
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(extra.unit_price || "0")} each
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* QR Code */}
              {order.qr_code && (
                <div className="glass-effect border border-primary/10 shadow-md bg-gradient-to-br from-primary/5 to-primary/0 p-6 rounded-2xl flex flex-col items-center">
                  <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <QrCode className="w-5 h-5" /> QR Code
                  </h3>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-40 h-40 flex items-center justify-center bg-background rounded-xl shadow-lg border border-primary/20 mb-2">
                      <Image
                        src={order.qr_code}
                        alt="QR Code"
                        width={224}
                        height={224}
                        className="w-56 h-56 md:w-64 md:h-64 object-contain"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-border bg-gradient-to-t from-primary/5 to-transparent">
          {order.status === "pending" && onRepayOrder && (
            <button
              onClick={() => onRepayOrder(order)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 hover:scale-105"
            >
              <CreditCard className="w-4 h-4" />
              Repay Order
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 text-muted-foreground hover:text-primary font-semibold rounded-lg transition-colors bg-primary/10 hover:bg-primary/20"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
