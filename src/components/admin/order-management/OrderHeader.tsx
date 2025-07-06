import React, { memo } from "react";
import {
  RefreshCw,
  Receipt,
  CheckCircle,
  Clock,
  XCircle,
  DollarSign,
  TrendingUp,
  Award,
  Sparkles,
} from "lucide-react";

interface OrderHeaderProps {
  statistics: {
    totalOrders: number;
    successOrders: number;
    pendingOrders: number;
    failedOrders: number;
    totalRevenue: number; // Now comes as number from backend
  };
  onRefresh: () => void;
  loading: boolean;
  formatCurrency: (amount: string | number) => string;
}

const statCards = [
  {
    key: "totalOrders",
    label: "Total Orders",
    icon: Receipt,
    gradient: "from-blue-600/20 to-indigo-700/20",
    iconBg: "bg-blue-500/25",
    textColor: "text-blue-400",
    borderColor: "border-blue-500/30",
    hoverShadow: "hover:shadow-blue-500/20",
  },
  {
    key: "successOrders",
    label: "Success",
    icon: CheckCircle,
    gradient: "from-green-600/20 to-emerald-700/20",
    iconBg: "bg-green-500/25",
    textColor: "text-green-400",
    borderColor: "border-green-500/30",
    hoverShadow: "hover:shadow-green-500/20",
  },
  {
    key: "pendingOrders",
    label: "Pending",
    icon: Clock,
    gradient: "from-yellow-600/20 to-orange-700/20",
    iconBg: "bg-yellow-500/25",
    textColor: "text-yellow-400",
    borderColor: "border-yellow-500/30",
    hoverShadow: "hover:shadow-yellow-500/20",
  },
  {
    key: "failedOrders",
    label: "Failed",
    icon: XCircle,
    gradient: "from-red-600/20 to-red-700/20",
    iconBg: "bg-red-500/25",
    textColor: "text-red-400",
    borderColor: "border-red-500/30",
    hoverShadow: "hover:shadow-red-500/20",
  },
  {
    key: "totalRevenue",
    label: "Revenue",
    icon: DollarSign,
    gradient: "from-emerald-600/20 to-teal-700/20",
    iconBg: "bg-emerald-500/25",
    textColor: "text-emerald-400",
    borderColor: "border-emerald-500/30",
    hoverShadow: "hover:shadow-emerald-500/20",
  },
];

const OrderHeader: React.FC<OrderHeaderProps> = memo(
  ({ statistics, onRefresh, loading, formatCurrency }) => {
    return (
      //   <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl animate-fade-in-up">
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
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 group-hover:scale-105 transition-transform duration-500">
                Order Management
              </h1>
              <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 group-hover:text-foreground/80 transition-colors duration-300">
                Track and manage all customer orders in real-time
              </p>
            </div>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="group bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold px-6 py-3 rounded-xl shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105 disabled:hover:scale-100 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center gap-3">
                <RefreshCw
                  className={`w-5 h-5 ${loading ? "animate-spin" : ""}`}
                />
                <span>Refresh Data</span>
                <Sparkles className="h-4 w-4" />
              </div>
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-8">
            {statCards.map((card, index) => {
              const Icon = card.icon;
              let value: string | number =
                statistics[card.key as keyof typeof statistics];
              if (card.key === "totalRevenue") {
                value = formatCurrency(Number(statistics.totalRevenue));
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
                      {value}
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

OrderHeader.displayName = "OrderHeader";

export default OrderHeader;
