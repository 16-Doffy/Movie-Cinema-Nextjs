import React, { useState, useEffect, useMemo } from "react";
import { TrendingUp, TrendingDown, Minus, ChevronDown } from "lucide-react";
import { EnhancedOrder } from "@/api/modules/orders";

interface ProfitComparisonData {
  selectedMonth: number;
  previousMonth: number;
  difference: number;
  percentageChange: number;
}

interface ProfitComparisonTableProps {
  className?: string;
  orders: EnhancedOrder[];
}

const ProfitComparisonTable: React.FC<ProfitComparisonTableProps> = ({
  className = "",
  orders,
}) => {
  const [comparisonData, setComparisonData] =
    useState<ProfitComparisonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Tạo danh sách 12 tháng gần nhất
  const generateMonthOptions = () => {
    const options = [];
    const currentDate = new Date();

    for (let i = 0; i < 12; i++) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - i,
        1
      );
      const value = date.toISOString().slice(0, 7); // YYYY-MM
      const label = date.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "long",
      });
      options.push({ value, label });
    }

    console.log("Generated month options:", options);
    return options;
  };

  const monthOptions = generateMonthOptions();

  useEffect(() => {
    // Set tháng hiện tại làm mặc định
    if (!selectedMonth) {
      const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
      console.log("Setting default month:", currentMonth);
      setSelectedMonth(currentMonth);
    }
  }, []);

  // Tính toán dữ liệu so sánh từ orders
  const calculateComparisonData = useMemo(() => {
    if (!orders || orders.length === 0 || !selectedMonth) {
      return {
        selectedMonth: 0,
        previousMonth: 0,
        difference: 0,
        percentageChange: 0,
      };
    }

    // Tính tháng trước
    const selectedDate = new Date(selectedMonth + "-01");
    const previousDate = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() - 1,
      1
    );
    const previousMonthStr = previousDate.toISOString().slice(0, 7);

    // Debug: Log tất cả orders để xem định dạng ngày
    console.log(
      "All orders for profit comparison:",
      orders.map((order) => ({
        id: order.id,
        order_date: order.order_date,
        parsed_date: new Date(order.order_date).toISOString(),
        year: new Date(order.order_date).getFullYear(),
        month: new Date(order.order_date).getMonth(),
        status: order.status,
        total_prices: order.total_prices,
      }))
    );

    console.log("Calculating profit comparison:", {
      selectedMonth,
      selectedDate: selectedDate.toISOString(),
      previousMonthStr,
      previousDate: previousDate.toISOString(),
      totalOrders: orders.length,
    });

    // Lọc orders theo tháng được chọn (chỉ tính orders thành công)
    const selectedMonthOrders = orders.filter((order) => {
      const orderDate = new Date(order.order_date);
      const isSameMonth =
        orderDate.getFullYear() === selectedDate.getFullYear() &&
        orderDate.getMonth() === selectedDate.getMonth();
      const isMatch = isSameMonth && order.status === "success";

      if (isSameMonth) {
        console.log(
          `Order ${
            order.id
          }: year=${orderDate.getFullYear()}, month=${orderDate.getMonth()}, selectedYear=${selectedDate.getFullYear()}, selectedMonth=${selectedDate.getMonth()}, isSameMonth=${isSameMonth}, status=${
            order.status
          }, match=${isMatch}`
        );
      }
      return isMatch;
    });

    // Lọc orders theo tháng trước (chỉ tính orders thành công)
    const previousMonthOrders = orders.filter((order) => {
      const orderDate = new Date(order.order_date);
      const isSameMonth =
        orderDate.getFullYear() === previousDate.getFullYear() &&
        orderDate.getMonth() === previousDate.getMonth();
      const isMatch = isSameMonth && order.status === "success";

      if (isSameMonth) {
        console.log(
          `Order ${
            order.id
          }: year=${orderDate.getFullYear()}, month=${orderDate.getMonth()}, previousYear=${previousDate.getFullYear()}, previousMonth=${previousDate.getMonth()}, isSameMonth=${isSameMonth}, status=${
            order.status
          }, match=${isMatch}`
        );
      }
      return isMatch;
    });

    // Tính tổng doanh thu cho mỗi tháng
    const selectedMonthTotal = selectedMonthOrders.reduce(
      (sum: number, order: EnhancedOrder) =>
        sum + parseFloat(order.total_prices),
      0
    );
    const previousMonthTotal = previousMonthOrders.reduce(
      (sum: number, order: EnhancedOrder) =>
        sum + parseFloat(order.total_prices),
      0
    );

    const difference = selectedMonthTotal - previousMonthTotal;
    const percentageChange =
      previousMonthTotal > 0
        ? (difference / previousMonthTotal) * 100
        : selectedMonthTotal > 0
        ? 100
        : 0;

    console.log("Profit comparison results:", {
      selectedMonth,
      previousMonthStr,
      selectedMonthTotal,
      previousMonthTotal,
      difference,
      percentageChange,
      selectedOrdersCount: selectedMonthOrders.length,
      previousOrdersCount: previousMonthOrders.length,
    });

    return {
      selectedMonth: selectedMonthTotal,
      previousMonth: previousMonthTotal,
      difference,
      percentageChange,
    };
  }, [orders, selectedMonth]);

  // Cập nhật comparisonData khi calculateComparisonData thay đổi
  useEffect(() => {
    if (calculateComparisonData) {
      setComparisonData(calculateComparisonData);
      setLoading(false);
    }
  }, [calculateComparisonData]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatPercentage = (percentage: number): string => {
    return `${percentage >= 0 ? "+" : ""}${percentage.toFixed(1)}%`;
  };

  const getTrendIcon = (percentage: number) => {
    if (percentage > 0) {
      return <TrendingUp className="w-4 h-4 text-green-500" />;
    } else if (percentage < 0) {
      return <TrendingDown className="w-4 h-4 text-red-500" />;
    } else {
      return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTrendColor = (percentage: number): string => {
    if (percentage > 0) return "text-green-500";
    if (percentage < 0) return "text-red-500";
    return "text-gray-500";
  };

  const getTrendBgColor = (percentage: number): string => {
    if (percentage > 0) return "bg-green-100";
    if (percentage < 0) return "bg-red-100";
    return "bg-gray-100";
  };

  // Tính toán phần trăm cho donut chart
  const getDonutPercentage = () => {
    if (!comparisonData) return 0;
    const total = comparisonData.selectedMonth + comparisonData.previousMonth;
    return total > 0 ? (comparisonData.selectedMonth / total) * 100 : 0;
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg p-6 shadow-lg ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="flex justify-between items-center">
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </div>
            <div className="w-20 h-20 bg-gray-200 rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg p-6 shadow-lg ${className}`}>
        <div className="text-red-500 text-center">
          <p>⚠️ {error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg p-6 shadow-lg ${className}`}>
      {/* Header với dropdown */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-gray-800">So sánh lợi nhuận</h3>

        {/* Dropdown chọn tháng */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <span className="text-gray-700">
              {monthOptions.find((opt) => opt.value === selectedMonth)?.label ||
                "Chọn tháng"}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-gray-500 transition-transform ${
                isDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
              {monthOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    console.log(
                      "Selected month from dropdown:",
                      option.value,
                      option.label
                    );
                    setSelectedMonth(option.value);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors ${
                    selectedMonth === option.value
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {comparisonData && (
        <div className="flex justify-between items-center">
          {/* Thông tin chính */}
          <div className="flex-1">
            <div className="text-3xl font-bold text-gray-800 mb-2">
              {formatCurrency(comparisonData.selectedMonth)}
            </div>

            <div className="flex items-center space-x-2 mb-4">
              <div
                className={`p-1 rounded ${getTrendBgColor(
                  comparisonData.percentageChange
                )}`}
              >
                {getTrendIcon(comparisonData.percentageChange)}
              </div>
              <span
                className={`text-sm ${getTrendColor(
                  comparisonData.percentageChange
                )}`}
              >
                {formatPercentage(comparisonData.percentageChange)} so với tháng
                trước
              </span>
            </div>

            {/* Legend */}
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Tháng này</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                <span>Tháng trước</span>
              </div>
            </div>
          </div>

          {/* Donut Chart */}
          <div className="relative w-24 h-24">
            <svg
              className="w-24 h-24 transform -rotate-90"
              viewBox="0 0 100 100"
            >
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="8"
                strokeDasharray={`${getDonutPercentage() * 2.51} 251`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">
                {getDonutPercentage().toFixed(0)}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Thông tin chi tiết */}
      {comparisonData && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Tháng trước:</span>
              <div className="font-medium text-gray-800">
                {formatCurrency(comparisonData.previousMonth)}
              </div>
            </div>
            <div>
              <span className="text-gray-500">Chênh lệch:</span>
              <div
                className={`font-medium ${getTrendColor(
                  comparisonData.difference
                )}`}
              >
                {formatCurrency(comparisonData.difference)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfitComparisonTable;
