import React, { useState } from "react";
import {
  Search,
  Filter,
  X,
  Calendar,
  CreditCard,
  RotateCcw,
  Badge,
  ChevronDown,
  Sparkles,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import { OrderStatusWithAll } from "@/api/modules/orders";

interface OrderFiltersProps {
  searchTerm: string;
  statusFilter: OrderStatusWithAll;
  startDate: string;
  endDate: string;
  paymentMethodFilter: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: OrderStatusWithAll) => void;
  onDateRangeChange: (startDate: string, endDate: string) => void;
  onPaymentMethodChange: (method: string) => void;
  onClearFilters: () => void;
}

const statusOptions = [
  {
    value: "all",
    label: "All Orders",
    color: "text-gray-400",
    bgColor: "bg-gray-500/20",
    borderColor: "border-gray-500/30",
    icon: Filter,
  },
  {
    value: "success",
    label: "Success",
    color: "text-green-400",
    bgColor: "bg-green-500/20",
    borderColor: "border-green-500/30",
    icon: CheckCircle,
  },
  {
    value: "pending",
    label: "Pending",
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/20",
    borderColor: "border-yellow-500/30",
    icon: Clock,
  },
  {
    value: "failed",
    label: "Failed",
    color: "text-red-400",
    bgColor: "bg-red-500/20",
    borderColor: "border-red-500/30",
    icon: XCircle,
  },
];

const paymentMethods = [
  {
    value: "",
    label: "All Payment Methods",
    color: "text-gray-400",
    bgColor: "bg-gray-500/20",
  },
  {
    value: "Cash",
    label: "Cash",
    color: "text-green-400",
    bgColor: "bg-green-500/20",
  },
  {
    value: "MoMo",
    label: "MoMo",
    color: "text-pink-400",
    bgColor: "bg-pink-500/20",
  },
  {
    value: "PayPal",
    label: "PayPal",
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
  },
  {
    value: "Visa",
    label: "Visa",
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
  },
  {
    value: "VNPay",
    label: "VNPay",
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/20",
  },
  {
    value: "ZaloPay",
    label: "ZaloPay",
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/20",
  },
];

const OrderFilters: React.FC<OrderFiltersProps> = ({
  searchTerm,
  statusFilter,
  startDate,
  endDate,
  paymentMethodFilter,
  onSearchChange,
  onStatusChange,
  onDateRangeChange,
  onPaymentMethodChange,
  onClearFilters,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasActiveFilters =
    searchTerm ||
    statusFilter !== "all" ||
    startDate ||
    endDate ||
    paymentMethodFilter;

  const activeFiltersCount = [
    searchTerm,
    statusFilter !== "all" ? statusFilter : null,
    startDate,
    endDate,
    paymentMethodFilter,
  ].filter(Boolean).length;

  const selectedStatus = statusOptions.find(
    (opt) => opt.value === statusFilter
  );
  const selectedPayment = paymentMethods.find(
    (opt) => opt.value === paymentMethodFilter
  );

  return (
    <div className="relative overflow-hidden rounded-2xl glass-effect-strong border border-gray-700/50 shadow-xl backdrop-blur-xl animate-fade-in">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-teal-500/5 animate-pulse"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent"></div>

      {/* Header */}
      <div className="relative bg-gradient-to-r from-gray-800/80 via-gray-900/80 to-gray-800/80 backdrop-blur-xl border-b border-gray-700/50 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-xl shadow-lg">
              <Filter className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Advanced Filters</h3>
              <p className="text-gray-400 text-sm">
                {activeFiltersCount > 0
                  ? `${activeFiltersCount} active filter${
                      activeFiltersCount > 1 ? "s" : ""
                    }`
                  : "Filter orders by various criteria"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <div className="flex items-center gap-2 glass-effect px-3 py-1 rounded-lg border border-orange-500/30">
                <Sparkles className="h-4 w-4 text-orange-400" />
                <span className="text-orange-300 text-sm font-medium">
                  {activeFiltersCount} Active
                </span>
              </div>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              aria-label={isExpanded ? "Collapse filters" : "Expand filters"}
              aria-expanded={isExpanded}
              className="p-2 hover:bg-blue-500/10 rounded-lg transition-all duration-300 glass-effect border border-gray-600/50"
            >
              <ChevronDown
                className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Filters Content */}
      <div
        className={`relative overflow-hidden transition-all duration-500 ${
          isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="p-6 bg-gradient-to-br from-gray-900/40 to-gray-800/40 backdrop-blur-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Enhanced Search */}
            <div className="relative group animate-slide-up">
              <label
                htmlFor="search-orders"
                className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2"
              >
                <Search className="w-4 h-4 text-blue-400" />
                Search Orders
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-400 transition-colors duration-300" />
                <input
                  id="search-orders"
                  type="text"
                  placeholder="Search by customer, movie, order ID..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  aria-label="Search orders by customer, movie, or order ID"
                  className="pl-10 pr-4 py-3 rounded-xl glass-effect border border-gray-600/50 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 bg-gray-800/50 text-white placeholder-gray-400 w-full transition-all duration-300 hover:border-gray-500/50 focus-glow text-left"
                />
                {searchTerm && (
                  <button
                    onClick={() => onSearchChange("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-600/50 rounded-full transition-colors duration-300"
                  >
                    <X className="w-4 h-4 text-gray-400 hover:text-red-400" />
                  </button>
                )}
              </div>
            </div>

            {/* Enhanced Status Filter */}
            <div className="relative group animate-slide-up animation-delay-100">
              <label
                htmlFor="status-filter"
                className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2"
              >
                <Badge className="w-4 h-4 text-green-400" />
                Order Status
              </label>
              <div className="relative">
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(e) =>
                    onStatusChange(e.target.value as OrderStatusWithAll)
                  }
                  aria-label="Filter orders by status"
                  className="appearance-none pl-10 pr-10 py-3 rounded-xl glass-effect border border-gray-600/50 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20 bg-gray-800/50 text-white w-full transition-all duration-300 hover:border-gray-500/50 focus-glow text-left"
                >
                  {statusOptions.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-gray-800 text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </div>
                {selectedStatus && statusFilter !== "all" && (
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <selectedStatus.icon
                      className={`w-4 h-4 ${selectedStatus.color}`}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Enhanced Payment Method Filter */}
            <div className="relative group animate-slide-up animation-delay-200">
              <label
                htmlFor="payment-method-filter"
                className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2"
              >
                <CreditCard className="w-4 h-4 text-purple-400" />
                Payment Method
              </label>
              <div className="relative">
                <select
                  id="payment-method-filter"
                  value={paymentMethodFilter}
                  onChange={(e) => onPaymentMethodChange(e.target.value)}
                  aria-label="Filter orders by payment method"
                  className="appearance-none pl-10 pr-10 py-3 rounded-xl glass-effect border border-gray-600/50 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 bg-gray-800/50 text-white w-full transition-all duration-300 hover:border-gray-500/50 focus-glow text-left"
                >
                  {paymentMethods.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      className="bg-gray-800 text-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Enhanced Date Range */}
            <div className="md:col-span-2 lg:col-span-1 animate-slide-up animation-delay-300">
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                Date Range
              </label>
              <div className="flex gap-3 items-center">
                <div className="relative flex-1">
                  <label htmlFor="start-date" className="sr-only">
                    Start date
                  </label>
                  <input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => onDateRangeChange(e.target.value, endDate)}
                    aria-label="Start date for order filter"
                    className={`group flex items-center gap-2 px-3 py-3 rounded-lg text-md font-medium transition-all duration-300 border animate-slide-up ${
                      startDate
                        ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-400 shadow-lg"
                        : "bg-gray-700/50 border-gray-600/50 text-gray-400 hover:bg-gray-600/50"
                    }`}
                  />
                </div>
                <div className="flex items-center justify-center min-w-[40px]">
                  <span className="text-gray-400 font-medium">to</span>
                </div>
                <div className="relative flex-1">
                  <label htmlFor="end-date" className="sr-only">
                    End date
                  </label>
                  <input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) =>
                      onDateRangeChange(startDate, e.target.value)
                    }
                    aria-label="End date for order filter"
                    className={`group flex items-center gap-2 px-3 py-3 rounded-lg text-md font-medium transition-all duration-300 border animate-slide-up ${
                      endDate
                        ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-400 shadow-lg"
                        : "bg-gray-700/50 border-gray-600/50 text-gray-400 hover:bg-gray-600/50"
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Enhanced Clear Filters Button */}
            {hasActiveFilters && (
              <div className="flex items-end animate-slide-up animation-delay-400">
                <button
                  onClick={onClearFilters}
                  className="group flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-600/20 to-red-700/20 border border-red-500/30 text-red-300 font-medium hover:from-red-600/30 hover:to-red-700/30 hover:border-red-500/50 transition-all duration-300 transform hover:scale-105 glass-effect w-full justify-center enhanced-button"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>
                  <div className="relative flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-300" />
                    <span>Clear All Filters</span>
                    <Sparkles className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Filter Chips (Always Visible) */}
      <div className="relative bg-gradient-to-r from-gray-800/60 via-gray-900/60 to-gray-800/60 backdrop-blur-xl border-t border-gray-700/50 p-4">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-gray-400 font-medium">
            Quick Filters:
          </span>

          {/* Status Quick Filters */}
          {statusOptions.slice(1).map((status, index) => (
            <button
              key={status.value}
              onClick={() => {
                if (statusFilter === status.value) {
                  onStatusChange("all");
                } else {
                  onStatusChange(status.value as OrderStatusWithAll);
                }
              }}
              className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300 border animate-slide-up ${
                statusFilter === status.value
                  ? `${status.bgColor} ${status.borderColor} ${status.color} shadow-lg`
                  : "bg-gray-700/50 border-gray-600/50 text-gray-400 hover:bg-gray-600/50"
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <status.icon className="w-3 h-3" />
              <span>{status.label}</span>
            </button>
          ))}

          {/* Payment Method Quick Filters */}
          {paymentMethods.slice(1).map((payment, index) => (
            <button
              key={payment.value}
              onClick={() => {
                if (paymentMethodFilter === payment.value) {
                  onPaymentMethodChange("");
                } else {
                  onPaymentMethodChange(payment.value);
                }
              }}
              className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300 border animate-slide-up ${
                paymentMethodFilter === payment.value
                  ? `${payment.bgColor} border-gray-500/50 ${payment.color} shadow-lg`
                  : "bg-gray-700/50 border-gray-600/50 text-gray-400 hover:bg-gray-600/50"
              }`}
              style={{ animationDelay: `${(index + 4) * 100}ms` }}
            >
              <span>{payment.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

OrderFilters.displayName = "OrderFilters";

export default OrderFilters;
