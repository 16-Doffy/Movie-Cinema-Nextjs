import React, { memo } from "react";
import {
  Eye,
  Calendar,
  User,
  CreditCard,
  MapPin,
  Film,
  Ticket,
  ShoppingBag,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { EnhancedOrder } from "@/api/modules/orders";

interface OrderCardProps {
  order: EnhancedOrder;
  onViewDetails: (order: EnhancedOrder) => void;
  getStatusColor: (status: string) => string;
  formatCurrency: (amount: string | number) => string;
  formatDate: (dateString: string) => string;
  listMode?: boolean;
}

const OrderCard: React.FC<OrderCardProps> = memo(
  ({
    order,
    onViewDetails,
    getStatusColor,
    formatCurrency,
    formatDate,
    listMode = false,
  }) => {
    const getStatusIcon = (status: string) => {
      switch (status.toLowerCase()) {
        case "success":
          return <CheckCircle className="h-4 w-4" />;
        case "pending":
          return <Clock className="h-4 w-4" />;
        case "failed":
          return <XCircle className="h-4 w-4" />;
        default:
          return <AlertCircle className="h-4 w-4" />;
      }
    };

    const getStatusGradient = (status: string) => {
      switch (status.toLowerCase()) {
        case "success":
          return "from-green-500/15 to-emerald-600/15 border-green-500/30 hover:border-green-400/60 hover:shadow-green-500/20";
        case "pending":
          return "from-yellow-500/15 to-orange-600/15 border-yellow-500/30 hover:border-yellow-400/60 hover:shadow-yellow-500/20";
        case "failed":
          return "from-red-500/15 to-red-600/15 border-red-500/30 hover:border-red-400/60 hover:shadow-red-500/20";
        default:
          return "from-gray-500/15 to-gray-600/15 border-gray-500/30 hover:border-gray-400/60 hover:shadow-gray-500/20";
      }
    };

    if (listMode) {
      return (
        <div
          className={`group relative overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:scale-[1.01] glass-effect bg-gradient-to-br ${getStatusGradient(
            order.status
          )} shadow-lg rounded-2xl p-6`}
        >
          {/* Animated background gradient */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-600/5 animate-pulse" />
          </div>

          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex-1 min-w-0 flex flex-col md:flex-row md:items-center gap-4">
              {/* Order Status & Price */}
              <div className="flex flex-col gap-2 min-w-0">
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border-2 shadow-lg transition-all duration-300 ${getStatusColor(
                    order.status
                  )}`}
                >
                  {getStatusIcon(order.status)}
                  <span>{order.status.toUpperCase()}</span>
                </div>
                <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                  {formatCurrency(order.total_prices)}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(order.order_date)}</span>
                </div>
              </div>

              {/* Order Details */}
              <div className="flex-1 min-w-0 space-y-3">
                <div className="font-bold text-xl text-white">
                  Order #{order.id}
                </div>

                <div className="flex items-center gap-2 text-gray-300">
                  <User className="h-4 w-4 text-blue-400" />
                  <span className="font-medium">
                    {order.user?.username || "Unknown"}
                  </span>
                  <span className="text-gray-500">
                    ({order.user?.email || "No email"})
                  </span>
                </div>

                <div className="flex items-center gap-2 text-gray-300">
                  <MapPin className="h-4 w-4 text-green-400" />
                  <span>{order.cinemaroom?.name || "Unknown Cinema"}</span>
                </div>

                <div className="flex items-center gap-2 text-gray-300">
                  <Film className="h-4 w-4 text-purple-400" />
                  <span>
                    {order.orderDetails[0]?.movie?.name || "Unknown Movie"}
                  </span>
                </div>

                {/* Payment Method */}
                <div className="flex items-center gap-2 text-gray-300">
                  <CreditCard className="h-4 w-4 text-yellow-400" />

                  <span>
                    {order.transaction?.PaymentMethod?.method_name ||
                      "Unknown Payment"}
                  </span>
                </div>

                {/* Additional Info */}
                <div className="flex items-center gap-4 text-sm">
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
              </div>
            </div>

            {/* Action Button */}
            <div className="flex-shrink-0">
              <button
                onClick={() => onViewDetails(order)}
                aria-label={`View details for order ${order.id}`}
                className="group/btn bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-6 py-3 rounded-xl shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  <span>View Details</span>
                  <Sparkles className="h-4 w-4" />
                </div>
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Grid Mode
    return (
      <div
        className={`group relative overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] glass-effect bg-gradient-to-br ${getStatusGradient(
          order.status
        )} shadow-lg rounded-2xl p-6`}
      >
        {/* Animated background gradient */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-600/5 animate-pulse" />
        </div>

        <div className="relative space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold border-2 shadow-lg transition-all duration-300 ${getStatusColor(
                order.status
              )}`}
            >
              {getStatusIcon(order.status)}
              <span>{order.status.toUpperCase()}</span>
            </div>
            <div className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              {formatCurrency(order.total_prices)}
            </div>
          </div>

          {/* Order ID */}
          <div className="font-bold text-lg text-white group-hover:text-blue-200 transition-colors duration-300">
            Order #{order.id}
          </div>

          {/* Customer Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-300">
              <User className="h-4 w-4 text-blue-400" />
              <span className="font-medium">
                {order.user?.username || "Unknown"}
              </span>
            </div>
            <div className="text-sm text-gray-400 ml-6">
              {order.user?.email || "No email"}
            </div>
          </div>

          {/* Cinema & Movie */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-300">
              <MapPin className="h-4 w-4 text-green-400" />
              <span className="text-sm">
                {order.cinemaroom?.name || "Unknown Cinema"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-300">
              <Film className="h-4 w-4 text-purple-400" />
              <span className="text-sm">
                {order.orderDetails[0]?.movie?.name || "Unknown Movie"}
              </span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="flex items-center gap-2 text-gray-300">
            <CreditCard className="h-4 w-4 text-yellow-400" />

            <span className="text-sm">
              {order.transaction?.PaymentMethod?.method_name ||
                "Unknown Payment"}
            </span>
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

          {/* Date */}
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(order.order_date)}</span>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              onClick={() => onViewDetails(order)}
              aria-label={`View details for order ${order.id}`}
              className="w-full group/btn bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-4 py-3 rounded-xl shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center justify-center gap-2">
                <Eye className="h-4 w-4" />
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
