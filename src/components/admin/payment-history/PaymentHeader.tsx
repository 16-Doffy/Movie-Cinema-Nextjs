import React, { memo, useEffect, useState, useCallback } from "react";
import {
  RefreshCw,
  Sparkles,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  CreditCard,
} from "lucide-react";
import {
  paymentMethodsApi,
  AllPaymentGatewayStatus,
} from "@/api/modules/payment-methods";

const statCards = [
  {
    key: "totalOrders",
    label: "Total Orders (updated after 12:00 AM)",
    icon: DollarSign,
    gradient: "from-blue-500/20 to-blue-700/20",
    borderColor: "border-blue-500/30",
    hoverShadow: "hover:shadow-blue-500/30",
    iconBg: "bg-blue-700/20",
    textColor: "text-blue-400",
  },
  {
    key: "totalPaymentMethods",
    label: "Total Payment Methods",
    icon: CreditCard,
    gradient: "from-yellow-500/20 to-yellow-700/20",
    borderColor: "border-yellow-500/30",
    hoverShadow: "hover:shadow-yellow-500/30",
    iconBg: "bg-yellow-700/20",
    textColor: "text-yellow-400",
  },
  {
    key: "successOrders",
    label: "Success",
    icon: CheckCircle,
    gradient: "from-green-500/20 to-green-700/20",
    borderColor: "border-green-500/30",
    hoverShadow: "hover:shadow-green-500/30",
    iconBg: "bg-green-700/20",
    textColor: "text-green-400",
  },
  {
    key: "pendingOrders",
    label: "Pending",
    icon: Clock,
    gradient: "from-yellow-500/20 to-yellow-700/20",
    borderColor: "border-yellow-500/30",
    hoverShadow: "hover:shadow-yellow-500/30",
    iconBg: "bg-yellow-700/20",
    textColor: "text-yellow-400",
  },
  {
    key: "failedOrders",
    label: "Failed",
    icon: XCircle,
    gradient: "from-red-500/20 to-red-700/20",
    borderColor: "border-red-500/30",
    hoverShadow: "hover:shadow-red-500/30",
    iconBg: "bg-red-700/20",
    textColor: "text-red-400",
  },
  {
    key: "totalRevenue",
    label: "Revenue",
    icon: DollarSign,
    gradient: "from-green-500/20 to-green-700/20",
    borderColor: "border-green-500/30",
    hoverShadow: "hover:shadow-green-500/30",
    iconBg: "bg-green-700/20",
    textColor: "text-green-400",
  },
];

interface OrderHeaderProps {
  statistics: {
    totalOrders: number;
    totalPaymentMethods: number;
    successOrders: number;
    pendingOrders: number;
    failedOrders: number;
    totalRevenue: number;
  };
  onRefresh: () => void;
  loading: boolean;
  formatCurrency: (amount: string | number) => string;
}

const PaymentHeader: React.FC<OrderHeaderProps> = memo(
  ({ statistics, onRefresh, loading, formatCurrency }) => {
    const [paymentMethodsData, setPaymentMethodsData] = useState({
      totalMethods: 0,
      methodsList: [] as { id: number; name: string }[],
      gatewayStatus: {} as AllPaymentGatewayStatus,
      loading: false,
      error: null as string | null,
    });

    const fetchPaymentData = useCallback(async () => {
      setPaymentMethodsData((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }));

      try {
        const methods = await paymentMethodsApi.getAll();
        console.log("Payment methods response:", methods);

        // Lấy tất cả methods (không filter is_active và is_deleted)
        const totalMethods = methods.length;
        const methodsList = methods.map((m) => ({ id: m.id, name: m.name }));

        console.log("Total methods:", totalMethods);
        console.log("Methods list:", methodsList);

        setPaymentMethodsData({
          totalMethods,
          methodsList,
          gatewayStatus: {} as AllPaymentGatewayStatus,
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error("Failed to fetch payment data:", error);
        setPaymentMethodsData((prev) => ({
          ...prev,
          loading: false,
          error: "Không thể tải dữ liệu phương thức thanh toán",
        }));
      }
    }, []);

    useEffect(() => {
      fetchPaymentData();
    }, [fetchPaymentData]);

    // Tính toán thống kê từ gateway status
    const enhancedStatistics = {
      ...statistics,
      totalPaymentMethods: paymentMethodsData.totalMethods,
    };

    const handleRefresh = useCallback(() => {
      onRefresh();
      fetchPaymentData();
    }, [onRefresh, fetchPaymentData]);

    return (
      <div>
        <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(90deg, currentColor 1px, transparent 1px), linear-gradient(currentColor 1px, transparent 1px)`,
            backgroundSize: "20px 20px",
            animation: "grid-move 20s linear infinite",
          }}
        />
        <div className="relative p-8 md:p-12 group">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-4">
              <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 group-hover:scale-105 transition-transform duration-500">
                Payment History Management
              </h2>
              <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 group-hover:text-foreground/80 transition-colors duration-300">
                Track and manage payment history in real-time
              </p>
              {paymentMethodsData.error && (
                <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  ⚠️ {paymentMethodsData.error}
                </div>
              )}
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading || paymentMethodsData.loading}
              aria-label={loading ? "Refreshing data..." : "Refresh order data"}
              className="group bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold px-6 py-3 rounded-xl shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105 disabled:hover:scale-100 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center gap-3">
                <RefreshCw
                  className={`w-5 h-5 ${
                    loading || paymentMethodsData.loading ? "animate-spin" : ""
                  }`}
                />
                <span>Refresh Data</span>
                <Sparkles className="h-4 w-4" />
              </div>
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-8">
            {statCards.map((card, index) => {
              const Icon = card.icon;
              let value: string | number;
              let isLoading = false;

              if (card.key === "totalPaymentMethods") {
                value = enhancedStatistics.totalPaymentMethods;
                isLoading = paymentMethodsData.loading;
              } else if (card.key === "totalRevenue") {
                value = formatCurrency(Number(enhancedStatistics.totalRevenue));
              } else {
                value =
                  enhancedStatistics[
                    card.key as keyof typeof enhancedStatistics
                  ];
              }

              return (
                <div
                  key={card.key}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className={`group relative overflow-hidden rounded-2xl glass-effect bg-gradient-to-br ${card.gradient} border ${card.borderColor} shadow-lg ${card.hoverShadow} backdrop-blur-sm transition-all duration-500 hover:-translate-y-1 hover:scale-[1.02] p-6 animate-slide-up`}
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${card.gradient.replace(
                        "/20",
                        "/5"
                      )} animate-pulse`}
                    />
                  </div>
                  <div className="relative flex flex-col items-center text-center">
                    <div
                      className={`p-3 rounded-full ${card.iconBg} shadow-lg mb-3 transition-all duration-300 group-hover:scale-110`}
                    >
                      <Icon className={`w-6 h-6 ${card.textColor}`} />
                    </div>
                    <div
                      className={`text-2xl font-bold ${card.textColor} mb-1 transition-all duration-300`}
                    >
                      {isLoading ? (
                        <div className="animate-pulse bg-gray-300 h-6 w-12 rounded"></div>
                      ) : (
                        value
                      )}
                    </div>
                    <div className="text-sm text-gray-300 font-medium">
                      {card.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);

PaymentHeader.displayName = "PaymentHeader";

export default PaymentHeader;
