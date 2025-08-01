import React, { memo } from "react";
import {
  Eye,
  Calendar,
  User,
  Film,
  Ticket,
  ShoppingBag,
  Hash,
  DollarSign,
  Mail,
} from "lucide-react";
import { EnhancedOrder } from "@/api/modules/orders";

interface OrderCardProps {
  order: EnhancedOrder;
  onViewDetails: (order: EnhancedOrder) => void;
  getStatusColor: (status: string) => string;
  formatCurrency: (amount: string | number) => string;
  formatDate: (dateString: string) => string;
}

const OrderCard: React.FC<OrderCardProps> = memo(
  ({ order, onViewDetails, formatCurrency, formatDate }) => {
    const getStatusStyling = (status: string) => {
      switch (status.toLowerCase()) {
        case "success":
          return {
            bg: "bg-gradient-to-r from-green-500/15 to-emerald-500/15",
            border: "border-green-500/40",
            text: "text-green-300",
            glow: "shadow-green-500/20",
          };
        case "pending":
          return {
            bg: "bg-gradient-to-r from-yellow-500/15 to-amber-500/15",
            border: "border-yellow-500/40",
            text: "text-yellow-300",
            glow: "shadow-yellow-500/20",
          };
        case "failed":
          return {
            bg: "bg-gradient-to-r from-red-500/15 to-red-600/15",
            border: "border-red-500/40",
            text: "text-red-300",
            glow: "shadow-red-500/20",
          };
        default:
          return {
            bg: "bg-gradient-to-r from-gray-500/15 to-gray-600/15",
            border: "border-gray-500/40",
            text: "text-gray-300",
            glow: "shadow-gray-500/20",
          };
      }
    };

    const statusStyle = getStatusStyling(order.status);
    const methodName =
      order.transaction?.PaymentMethod?.method_name || "Unknown";

    // Grid Mode
    return (
      <div className="group bg-secondary/50 hover:bg-gradient-to-r hover:from-primary/5 hover:to-primary/10 transition-all duration-300 border-b border-gray-700/30 hover:border-primary/20 animate-slide-up order-card">
        <div className="relative space-y-4 p-6">
          {/* Header with Order ID and Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Hash className="h-4 w-4 text-primary/50" />
              </div>
              <div>
                <div className="font-mono font-bold text-primary/50 group-hover:text-primary/30 transition-colors">
                  #{order.id}
                </div>
                <div className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                  Order ID
                </div>
              </div>
            </div>
            <span
              className={`px-4 py-2 rounded-xl text-xs font-bold border-2 shadow-lg transition-all duration-300 group-hover:scale-105 ${statusStyle.bg} ${statusStyle.border} ${statusStyle.text} ${statusStyle.glow}`}
            >
              {order.status.toUpperCase()}
            </span>
          </div>

          {/* Customer Info */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-500/20 to-teal-600/20 rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
              <User className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-emerald-300 transition-colors">
                {order.user?.username || "Unknown User"}
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-400 group-hover:text-gray-300 transition-colors">
                <Mail className="h-3 w-3" />
                {order.user?.email || "No email"}
              </div>
            </div>
          </div>

          {/* Date */}
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-600/20 rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Calendar className="h-4 w-4 text-purple-400" />
            </div>
            <div>
              <div className="font-medium text-white group-hover:text-purple-300 transition-colors">
                {formatDate(order.order_date)}
              </div>
              <div className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                Order Date
              </div>
            </div>
          </div>

          {/* Movie */}
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-red-500/20 to-orange-600/20 rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Film className="h-4 w-4 text-red-400" />
            </div>
            <div>
              <div className="font-bold text-white group-hover:text-red-300 transition-colors max-w-[200px] truncate">
                {order.movie?.name || "No Movie"}
              </div>
              <div className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                Movie Title
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-green-500/20 to-emerald-600/20 rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
              <DollarSign className="h-4 w-4 text-green-400" />
            </div>
            <div>
              <div className="font-bold text-green-400 group-hover:text-green-300 transition-colors">
                {formatCurrency(order.total_prices)}
              </div>
              <div className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                <div
                  className={
                    "font-bold transition-colors " +
                    (methodName === "MoMo"
                      ? "text-[#D82D8B]"
                      : methodName === "Paypal" ||
                        methodName === "Visa" ||
                        methodName === "ZaloPay"
                      ? "text-blue-400"
                      : methodName === "VNPay"
                      ? "text-indigo-400"
                      : methodName === "Cash"
                      ? "text-gray-400"
                      : "text-gray-400")
                  }
                >
                  {methodName}
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Ticket className="h-4 w-4 text-indigo-400" />
              <span className="text-gray-400">
                {order.orderDetails.length} tickets
              </span>
            </div>
            {order.orderExtras && order.orderExtras.length > 0 && (
              <div className="flex items-center gap-1">
                <ShoppingBag className="h-4 w-4 text-pink-400" />
                <span className="text-gray-400">
                  {order.orderExtras.length} extras
                </span>
              </div>
            )}
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              onClick={() => onViewDetails(order)}
              aria-label={`View details for order ${order.id}`}
              className="w-full group/btn relative overflow-hidden px-3 py-3 bg-gradient-to-r from-blue-600/80 to-purple-600/80 hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105 enhanced-button"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center justify-center gap-2">
                <Eye className="h-5 w-5" />
                <span>View Details</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }
);

OrderCard.displayName = "OrderCard";

export default OrderCard;
