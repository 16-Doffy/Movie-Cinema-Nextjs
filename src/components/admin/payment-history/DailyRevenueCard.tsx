import React, { useState, useEffect, useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  DollarSign,
} from "lucide-react";
import { EnhancedOrder } from "@/api/modules/orders";

interface DailyRevenueData {
  selectedDate: string;
  previousDate: string;
  currentRevenue: number;
  previousRevenue: number;
  difference: number;
  percentageChange: number;
}

interface DailyRevenueCardProps {
  className?: string;
  orders: EnhancedOrder[];
}

const DailyRevenueCard: React.FC<DailyRevenueCardProps> = ({
  className = "",
  orders,
}) => {
  const [revenueData, setRevenueData] = useState<DailyRevenueData | null>(null);
  const [loading, setLoading] = useState(false); // Không cần loading vì tính toán từ dữ liệu có sẵn
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  // Tính toán doanh thu từ dữ liệu orders
  const calculateDailyRevenue = useMemo(() => {
    if (!orders || orders.length === 0) {
      return {
        currentRevenue: 0,
        previousRevenue: 0,
        difference: 0,
        percentageChange: 0,
      };
    }

    // Tính ngày hôm qua
    const currentDate = new Date(selectedDate);
    const previousDate = new Date(currentDate);
    previousDate.setDate(currentDate.getDate() - 1);
    const previousDateStr = previousDate.toISOString().split("T")[0];

    // Debug: Log tất cả orders để xem định dạng ngày
    console.log(
      "All orders dates:",
      orders.map((order) => ({
        id: order.id,
        order_date: order.order_date,
        parsed_date: new Date(order.order_date).toISOString().split("T")[0],
        status: order.status,
        total_prices: order.total_prices,
      }))
    );

    // Lọc orders theo ngày được chọn (chỉ tính orders thành công)
    const currentDayOrders = orders.filter((order) => {
      // So sánh ngày theo cách đơn giản hơn để tránh timezone issues
      const orderDate = new Date(order.order_date);
      const selectedDateObj = new Date(selectedDate);

      const isSameDay =
        orderDate.getFullYear() === selectedDateObj.getFullYear() &&
        orderDate.getMonth() === selectedDateObj.getMonth() &&
        orderDate.getDate() === selectedDateObj.getDate();

      const isMatch = isSameDay && order.status === "success";

      if (isSameDay) {
        console.log(
          `Order ${order.id}: order_date=${
            order.order_date
          }, parsed=${orderDate.toISOString()}, selected=${selectedDate}, isSameDay=${isSameDay}, status=${
            order.status
          }, match=${isMatch}`
        );
      }
      return isMatch;
    });

    // Lọc orders theo ngày hôm qua
    const previousDayOrders = orders.filter((order) => {
      const orderDate = new Date(order.order_date);
      const previousDateObj = new Date(previousDateStr);

      const isSameDay =
        orderDate.getFullYear() === previousDateObj.getFullYear() &&
        orderDate.getMonth() === previousDateObj.getMonth() &&
        orderDate.getDate() === previousDateObj.getDate();

      return isSameDay && order.status === "success";
    });

    // Tính tổng doanh thu
    const currentRevenue = currentDayOrders.reduce((total, order) => {
      return total + parseFloat(order.total_prices);
    }, 0);

    const previousRevenue = previousDayOrders.reduce((total, order) => {
      return total + parseFloat(order.total_prices);
    }, 0);

    const difference = currentRevenue - previousRevenue;
    const percentageChange =
      previousRevenue > 0 ? (difference / previousRevenue) * 100 : 0;

    console.log("Calculated revenue:", {
      selectedDate,
      selectedDateObj: new Date(selectedDate).toISOString(),
      previousDateStr,
      currentRevenue,
      previousRevenue,
      currentOrdersCount: currentDayOrders.length,
      previousOrdersCount: previousDayOrders.length,
    });

    return {
      currentRevenue,
      previousRevenue,
      difference,
      percentageChange,
    };
  }, [orders, selectedDate]);

  // Cập nhật revenueData khi calculateDailyRevenue thay đổi
  useEffect(() => {
    if (calculateDailyRevenue) {
      const currentDate = new Date(selectedDate);
      const previousDate = new Date(currentDate);
      previousDate.setDate(currentDate.getDate() - 1);
      const previousDateStr = previousDate.toISOString().split("T")[0];

      setRevenueData({
        selectedDate,
        previousDate: previousDateStr,
        currentRevenue: calculateDailyRevenue.currentRevenue,
        previousRevenue: calculateDailyRevenue.previousRevenue,
        difference: calculateDailyRevenue.difference,
        percentageChange: calculateDailyRevenue.percentageChange,
      });
    }
  }, [calculateDailyRevenue, selectedDate]);

  // Không cần useEffect này nữa vì đã dùng useMemo
  // useEffect(() => {
  //   fetchDailyRevenue(selectedDate);
  // }, [selectedDate]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const getTrendIcon = () => {
    if (!revenueData) return <Minus className="w-4 h-4 text-gray-500" />;
    if (revenueData.percentageChange > 0) {
      return <TrendingUp className="w-4 h-4 text-green-500" />;
    } else if (revenueData.percentageChange < 0) {
      return <TrendingDown className="w-4 h-4 text-red-500" />;
    }
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  const getTrendColor = () => {
    if (!revenueData) return "text-gray-500";
    if (revenueData.percentageChange > 0) {
      return "text-green-500";
    } else if (revenueData.percentageChange < 0) {
      return "text-red-500";
    }
    return "text-gray-500";
  };

  const getDonutPercentage = () => {
    if (!revenueData) return 0;
    const total = revenueData.currentRevenue + revenueData.previousRevenue;
    return total > 0 ? (revenueData.currentRevenue / total) * 100 : 0;
  };

  if (loading) {
    return (
      <div
        className={`bg-gray-900 border-2 border-red-600 rounded-lg p-6 shadow-sm ${className}`}
      >
        <div className="animate-pulse">
          <div className="h-4 bg-red-700 rounded w-1/3 mb-4"></div>
          <div className="h-8 bg-red-700 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-red-700 rounded w-1/4 mb-6"></div>
          <div className="flex items-center justify-between">
            <div className="h-16 w-16 bg-red-700 rounded-full"></div>
            <div className="space-y-2">
              <div className="h-3 bg-red-700 rounded w-20"></div>
              <div className="h-3 bg-red-700 rounded w-16"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`bg-gray-900 border-2 border-red-600 rounded-lg p-6 shadow-sm ${className}`}
      >
        <div className="text-center text-red-200">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-gray-900 border-2 border-red-600 rounded-lg p-6 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-red-100">
          Revenue of {new Date(selectedDate).toLocaleDateString("vi-VN")}
        </h3>
        <div className="relative">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="appearance-none bg-red-800 border border-red-600 rounded-md px-3 py-2 text-sm text-red-100 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent placeholder-red-300"
          />
          <Calendar className="absolute right-3 top-2.5 w-4 h-4 text-red-300 pointer-events-none" />
        </div>
      </div>

      {revenueData && (
        <>
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5 text-red-300" />
              <span className="text-2xl font-bold text-red-100">
                {formatCurrency(revenueData.currentRevenue)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {getTrendIcon()}
              <span className={`text-sm font-medium ${getTrendColor()}`}>
                {revenueData.percentageChange > 0 ? "+" : ""}
                {revenueData.percentageChange.toFixed(1)}%
              </span>
              <span className="text-sm text-red-300">
                so với ngày{" "}
                {new Date(revenueData.previousDate).toLocaleDateString("vi-VN")}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            {/* Donut Chart */}
            <div className="relative w-16 h-16">
              <svg
                className="w-16 h-16 transform -rotate-90"
                viewBox="0 0 36 36"
              >
                <path
                  className="text-red-700"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="transparent"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-red-300 transition-all duration-500 ease-out"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray={`${getDonutPercentage()}, 100`}
                  strokeLinecap="round"
                  fill="transparent"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-medium text-red-200">
                  {getDonutPercentage().toFixed(0)}%
                </span>
              </div>
            </div>

            {/* Comparison Details */}
            <div className="text-right space-y-1">
              <div className="text-sm">
                <span className="text-red-300">Selected: </span>
                <span className="font-medium text-red-200">
                  {formatCurrency(revenueData.currentRevenue)}
                </span>
              </div>
              <div className="text-sm">
                <span className="text-red-300">Previous: </span>
                <span className="font-medium text-red-400">
                  {formatCurrency(revenueData.previousRevenue)}
                </span>
              </div>
              <div className="text-sm">
                <span className="text-red-300">Chênh lệch: </span>
                <span className={`font-medium ${getTrendColor()}`}>
                  {revenueData.difference > 0 ? "+" : ""}
                  {formatCurrency(revenueData.difference)}
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DailyRevenueCard;
