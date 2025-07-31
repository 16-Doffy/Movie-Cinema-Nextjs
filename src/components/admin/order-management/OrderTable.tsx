import React, { memo, useMemo } from "react";
import { EnhancedOrder } from "@/api/modules/orders";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Calendar,
  User,
  DollarSign,
  Film,
  Clock,
  Mail,
  Hash,
  Crown,
  Award,
  CreditCard,
} from "lucide-react";

interface OrderTableProps {
  orders: EnhancedOrder[];
  onViewDetails: (order: EnhancedOrder) => void;
  formatCurrency: (amount: string | number) => string;
  formatDate: (dateString: string) => string;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
  onSortChange: (sortBy: string, sortOrder: "ASC" | "DESC") => void;
  onRepay?: (order: EnhancedOrder) => void;
  onCancel?: (order: EnhancedOrder) => void;
}

// Memoized table row component for performance
const OrderTableRow = memo(
  ({
    order,
    onViewDetails,
    formatCurrency,
    formatDate,
    index,
    onRepay,
    onCancel,
  }: {
    order: EnhancedOrder;
    onViewDetails: (order: EnhancedOrder) => void;
    formatCurrency: (amount: string | number) => string;
    formatDate: (dateString: string) => string;
    index: number;
    onRepay?: (order: EnhancedOrder) => void;
    onCancel?: (order: EnhancedOrder) => void;
  }) => {
    const handleViewDetails = () => onViewDetails(order);
    const handleRepay = () => onRepay && onRepay(order);
    const handleCancel = () => onCancel && onCancel(order);

    // Get status-specific styling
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

    return (
      <tr
        className="group bg-secondary/50 hover:bg-gradient-to-r hover:from-primary/5 hover:to-primary/10 transition-all duration-300 border-b border-gray-700/30 hover:border-primary/20 animate-slide-up order-card"
        style={{ animationDelay: `${index * 50}ms` }}
      >
        {/* Order ID */}
        <td className="px-6 py-4 whitespace-nowrap">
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
        </td>

        {/* Customer */}
        <td className="px-6 py-4 whitespace-nowrap">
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
        </td>

        {/* Status */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <span
              className={`px-4 py-2 rounded-xl text-xs font-bold border-2 shadow-lg transition-all duration-300 group-hover:scale-105 ${statusStyle.bg} ${statusStyle.border} ${statusStyle.text} ${statusStyle.glow}`}
            >
              {order.status.toUpperCase()}
            </span>
            {order.status.toLowerCase() === "completed" && (
              <Crown className="h-4 w-4 text-yellow-400 animate-pulse" />
            )}
          </div>
        </td>

        {/* Date */}
        <td className="px-6 py-4 whitespace-nowrap">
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
        </td>

        {/* Movie */}
        <td className="px-6 py-4 whitespace-nowrap">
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
        </td>

        {/* Payment Method */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-yellow-500/20 to-orange-400/20 rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
              <CreditCard className="h-4 w-4 text-yellow-400" />
            </div>
            <div>
              <div
                className={
                  "font-bold transition-colors " +
                  (methodName === "MoMo"
                    ? "text-pink-400"
                    : methodName === "Paypal" ||
                      methodName === "Visa" ||
                      methodName === "ZaloPay"
                    ? "text-blue-400"
                    : methodName === "VNPay"
                    ? "text-yellow-400"
                    : methodName === "Cash"
                    ? "text-green-400"
                    : "text-gray-400")
                }
              >
                {methodName}
              </div>
              <div className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                Payment Method
              </div>
            </div>
          </div>
        </td>

        {/* Total */}
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-green-500/20 to-emerald-600/20 rounded-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
              <DollarSign className="h-4 w-4 text-green-400" />
            </div>
            <div>
              <div className="font-bold text-green-400 group-hover:text-green-300 transition-colors">
                {formatCurrency(order.total_prices)}
              </div>
              <div className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors">
                Total Amount
              </div>
            </div>
          </div>
        </td>

        {/* Actions */}
        <td className="px-4 py-4 whitespace-nowrap items-center text-center justify-center">
          <div className="flex flex-row gap-2 justify-center items-center">
            <button
              onClick={handleViewDetails}
              aria-label={`View details for order ${order.id}`}
              className="group/btn relative overflow-hidden px-3 py-3 bg-gradient-to-r from-blue-600/80 to-purple-600/80 hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105 enhanced-button"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
              <div className="items-center gap-2">
                <Eye className="h-5 w-5" />
              </div>
            </button>
            {/* Repay button: show only if status is pending */}
            {order.status.toLowerCase() === "pending" && (
              <button
                onClick={handleRepay}
                aria-label={`Repay order ${order.id}`}
                className="group/btn relative overflow-hidden px-3 py-3 bg-gradient-to-r from-green-600/80 to-emerald-600/80 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-300 transform hover:scale-105 enhanced-button"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                <div className="items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                </div>
              </button>
            )}
            {/* Cancel button: show only if status is pending */}
            {order.status.toLowerCase() === "pending" && (
              <button
                onClick={handleCancel}
                aria-label={`Cancel order ${order.id}`}
                className="group/btn relative overflow-hidden px-3 py-3 bg-gradient-to-r from-red-600/80 to-rose-600/80 hover:from-red-700 hover:to-rose-700 text-white font-bold rounded-xl shadow-lg shadow-red-500/25 hover:shadow-red-500/40 transition-all duration-300 transform hover:scale-105 enhanced-button"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                <div className="items-center gap-2">
                  <Clock className="h-5 w-5" />
                </div>
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  }
);

OrderTableRow.displayName = "OrderTableRow";

const OrderTable: React.FC<OrderTableProps> = ({
  orders,
  onViewDetails,
  formatCurrency,
  formatDate,
  sortBy,
  sortOrder,
  onSortChange,
  onRepay,
  onCancel,
}) => {
  const getSortProps = useMemo(
    () => (column: string) => {
      const isActive = sortBy === column;
      const nextOrder = isActive && sortOrder === "ASC" ? "DESC" : "ASC";
      return {
        isActive,
        nextOrder,
        onClick: () => onSortChange(column, nextOrder),
        icon: isActive ? (
          sortOrder === "ASC" ? (
            <ArrowUp className="w-4 h-4 text-primary/50 animate-bounce" />
          ) : (
            <ArrowDown className="w-4 h-4 text-primary/50 animate-bounce" />
          )
        ) : (
          <div className="w-4 h-4 opacity-0 group-hover:opacity-50 transition-opacity">
            <ArrowUp className="w-4 h-4 text-gray-400" />
          </div>
        ),
        className: `group cursor-pointer select-none transition-all duration-300 hover:bg-primary/10  px-2 py-1 -mx-2 -my-1 ${
          isActive
            ? "text-primary/50 bg-primary/10 shadow-lg shadow-primary/20"
            : "text-gray-300 hover:text-primary/50"
        }`,
      };
    },
    [sortBy, sortOrder, onSortChange]
  );

  const sortProps = useMemo(
    () => ({
      orderId: getSortProps("order.order_date"),
      customer: getSortProps("user.username"),
      movie: getSortProps("movie.name"),
      date: getSortProps("order.order_date"),
    }),
    [getSortProps]
  );

  return (
    <div className="relative">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5  blur-xl"></div>

      <div className="relative overflow-hidden rounded-2xl glass-effect-strong border border-gray-700/50 shadow-2xl shadow-gray-900/50">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700/30">
            <thead className="bg-gradient-to-r from-secondary/60 via-secondary/80 to-secondary/60 backdrop-blur-xl sticky top-0 z-10">
              <tr>
                <th
                  className={`px-6 py-4 text-left font-bold  tracking-wide ${sortProps.orderId.className}`}
                >
                  <div
                    className="flex items-center gap-2 text-primary/50"
                    onClick={sortProps.orderId.onClick}
                  >
                    <Hash className="h-4 w-4" />
                    <span>ID</span>
                    {sortProps.orderId.icon}
                  </div>
                </th>
                <th
                  className={`px-6 py-4 text-left font-bold tracking-wide ${sortProps.customer.className}`}
                >
                  <div
                    className="flex items-center gap-2"
                    onClick={sortProps.customer.onClick}
                  >
                    <User className="h-4 w-4" />
                    <span>Customer</span>
                    {sortProps.customer.icon}
                  </div>
                </th>
                <th className="px-6 py-4 text-left font-bold text-gray-300 tracking-wide">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    <span>Status</span>
                  </div>
                </th>
                <th
                  className={`px-6 py-4 text-left font-bold tracking-wide ${sortProps.date.className}`}
                >
                  <div
                    className="flex items-center gap-2"
                    onClick={sortProps.date.onClick}
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Date</span>
                    {sortProps.date.icon}
                  </div>
                </th>
                <th
                  className={`px-6 py-4 text-left font-bold tracking-wide ${sortProps.movie.className}`}
                >
                  <div
                    className="flex items-center gap-2"
                    onClick={sortProps.movie.onClick}
                  >
                    <Film className="h-4 w-4" />
                    <span>Movie</span>
                    {sortProps.movie.icon}
                  </div>
                </th>
                {/* Cột Payment Method mới */}
                <th className="px-6 py-4 text-left font-bold text-gray-300 tracking-wide">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    <span>Payment</span>
                  </div>
                </th>
                <th className="px-6 py-4 text-left font-bold text-gray-300 tracking-wide">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    <span>Total</span>
                  </div>
                </th>
                <th className="px-4 py-4 text-left font-bold text-gray-300 tracking-wide">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    <span>Actions</span>
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="bg-gradient-to-br from-gray-900/40 to-gray-800/40 backdrop-blur-sm divide-y divide-gray-700/20">
              {orders.map((order, index) => (
                <OrderTableRow
                  key={order.id}
                  order={order}
                  onViewDetails={onViewDetails}
                  formatCurrency={formatCurrency}
                  formatDate={formatDate}
                  index={index}
                  onRepay={onRepay}
                  onCancel={onCancel}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Enhanced Empty State */}
        {orders.length === 0 && (
          <div className="py-16 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="p-6 bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-3xl shadow-2xl">
                <Clock className="h-12 w-12 text-gray-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  No Orders Found
                </h3>
                <p className="text-gray-400">
                  No orders match your current filters
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(OrderTable);
