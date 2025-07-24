"use client";

import { useOverview } from "@/hooks/features/useOverview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Spinner from "@/components/common/Spinner";
import {
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  DollarSign,
  Film,
  Clock,
  Star,
  BarChart3,
  LineChart,
  PieChart,
  Eye,
  Filter,
  RefreshCw,
  Download,
  Calendar,
  ChevronRight,
  Activity,
  Zap,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart,
} from "recharts";
import { useState, useEffect } from "react";
import "@/styles/analytics.css";

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("7d");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const {
    useOverviewData,
    useAverageOrderValue,
    useCustomerRetention,
    usePeakHoursAnalysis,
    useMoviePerformance,
  } = useOverview();

  const {
    data: overviewData,
    isLoading: overviewLoading,
    error: overviewError,
  } = useOverviewData();
  const { data: avgOrderValue, isLoading: avgLoading } = useAverageOrderValue();
  const { data: customerRetention, isLoading: retentionLoading } =
    useCustomerRetention();
  const { data: peakHours, isLoading: peakHoursLoading } =
    usePeakHoursAnalysis();
  const { data: moviePerformance, isLoading: moviePerformanceLoading } =
    useMoviePerformance();

  // Auto-refresh animation trigger
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationKey((prev) => prev + 1);
    }, 30000); // Refresh animation every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => {
      setIsRefreshing(false);
      setAnimationKey((prev) => prev + 1);
    }, 1000);
  };

  const formatCurrency = (amount: number | undefined | null) => {
    const safeAmount = amount || 0;
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(safeAmount);
  };

  const formatPercentage = (value: number | undefined | null) => {
    const safeValue = value || 0;
    return `${safeValue.toFixed(1)}%`;
  };

  // Enhanced chart colors with gradients
  const COLORS = {
    primary: "#3b82f6",
    primaryGradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    secondary: "#10b981",
    secondaryGradient: "linear-gradient(135deg, #10b981 0%, #047857 100%)",
    accent: "#f59e0b",
    accentGradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    danger: "#ef4444",
    dangerGradient: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    purple: "#8b5cf6",
    purpleGradient: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
    pink: "#ec4899",
    pinkGradient: "linear-gradient(135deg, #ec4899 0%, #db2777 100%)",
  };

  // Prepare chart data with fallback mock data for demo
  const revenueChartData = overviewData?.reports?.revenueByMonth?.map(
    (item) => ({
      month: item.month,
      revenue: item.revenue,
      orders: item.orders,
    })
  ) || [
    { month: "Jan", revenue: 45000000, orders: 120 },
    { month: "Feb", revenue: 52000000, orders: 145 },
    { month: "Mar", revenue: 48000000, orders: 130 },
    { month: "Apr", revenue: 61000000, orders: 170 },
    { month: "May", revenue: 55000000, orders: 155 },
    { month: "Jun", revenue: 67000000, orders: 185 },
  ];

  const peakHoursChartData = (Array.isArray(peakHours) ? peakHours : [])
    ?.slice(0, 8)
    .map((hour) => ({
      hour: `${hour.hour || 0}:00`,
      bookings: hour.totalBookings || 0,
      revenue: hour.totalRevenue || 0,
    })) || [
    { hour: "14:00", bookings: 45, revenue: 12000000 },
    { hour: "15:00", bookings: 52, revenue: 14000000 },
    { hour: "16:00", bookings: 38, revenue: 10000000 },
    { hour: "17:00", bookings: 61, revenue: 16000000 },
    { hour: "18:00", bookings: 73, revenue: 19000000 },
    { hour: "19:00", bookings: 89, revenue: 23000000 },
    { hour: "20:00", bookings: 95, revenue: 25000000 },
    { hour: "21:00", bookings: 67, revenue: 18000000 },
  ];

  const moviePerformanceChartData = (Array.isArray(moviePerformance)
    ? moviePerformance
    : []
  )
    ?.slice(0, 6)
    .map((movie) => ({
      name:
        movie.movie_name?.substring(0, 15) +
          (movie.movie_name?.length > 15 ? "..." : "") || "Unknown",
      revenue: movie.total_revenue || 0,
      bookings: movie.total_bookings || 0,
      tickets: movie.total_tickets || 0,
    })) || [
    { name: "Spider-Man", revenue: 85000000, bookings: 245, tickets: 1200 },
    { name: "Avatar 2", revenue: 92000000, bookings: 280, tickets: 1450 },
    { name: "Black Panther", revenue: 78000000, bookings: 220, tickets: 1100 },
    { name: "Top Gun", revenue: 71000000, bookings: 195, tickets: 980 },
    { name: "Jurassic World", revenue: 65000000, bookings: 180, tickets: 890 },
    { name: "Thor", revenue: 58000000, bookings: 165, tickets: 750 },
  ];

  const customerRetentionChartData = customerRetention
    ? [
        {
          name: "New Customers",
          value: customerRetention.newCustomers || 0,
          color: COLORS.primary,
        },
        {
          name: "Returning Customers",
          value: customerRetention.returningCustomers || 0,
          color: COLORS.secondary,
        },
      ]
    : [
        { name: "New Customers", value: 1250, color: COLORS.primary },
        { name: "Returning Customers", value: 2840, color: COLORS.secondary },
      ];

  if (overviewLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <div className="relative">
            <Spinner />
            <div className="absolute inset-0 animate-ping">
              <div className="w-8 h-8 bg-primary/20 rounded-full opacity-20"></div>
            </div>
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-foreground">
              Loading Analytics
            </h3>
            <p className="text-sm text-muted-foreground">
              Gathering your latest data insights...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (overviewError) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-md mx-auto mt-20">
          <Card className="border-destructive/20 shadow-lg">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="h-6 w-6 text-destructive" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Failed to Load Analytics
              </h3>
              <p className="text-muted-foreground mb-4">
                {overviewError.message}
              </p>
              <button
                onClick={handleRefresh}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="space-y-8 p-6 max-w-7xl mx-auto">
        {/* Enhanced Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <BarChart3 className="h-6 w-6 text-primary-foreground" />
              </div>
              <h1 className="text-4xl font-bold text-foreground">
                Analytics Dashboard
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Comprehensive insights into revenue trends, customer behavior, and
              performance metrics
            </p>
          </div>

          {/* Control Panel */}
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-card rounded-lg border shadow-sm">
              <button
                onClick={() => setTimeRange("7d")}
                className={`px-4 py-2 text-sm font-medium rounded-l-lg transition-all ${
                  timeRange === "7d"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                7 Days
              </button>
              <button
                onClick={() => setTimeRange("30d")}
                className={`px-4 py-2 text-sm font-medium transition-all ${
                  timeRange === "30d"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                30 Days
              </button>
              <button
                onClick={() => setTimeRange("90d")}
                className={`px-4 py-2 text-sm font-medium rounded-r-lg transition-all ${
                  timeRange === "90d"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                90 Days
              </button>
            </div>

            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-2 px-4 py-2 bg-card border rounded-lg hover:bg-muted transition-all shadow-sm disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span className="text-sm font-medium">Refresh</span>
            </button>

            <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-sm">
              <Download className="h-4 w-4" />
              <span className="text-sm font-medium">Export</span>
            </button>
          </div>
        </div>

        {/* Enhanced Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="analytics-card relative overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-0 bg-card/80 backdrop-blur-sm card-hover-effect">
            <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Revenue
              </CardTitle>
              <div className="p-2 bg-primary rounded-lg pulse-glow">
                <DollarSign className="h-4 w-4 text-primary-foreground" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-foreground mb-1 counter-animation">
                {formatCurrency(overviewData?.summary?.totalRevenue)}
              </div>
              <p className="text-xs flex items-center gap-1">
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    (overviewData?.summary?.revenueGrowth || 0) >= 0
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
                      : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                  }`}
                >
                  {(overviewData?.summary?.revenueGrowth || 0) >= 0 ? (
                    <TrendingUp className="h-3 w-3 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1" />
                  )}
                  {formatPercentage(overviewData?.summary?.revenueGrowth)}
                </span>
                <span className="text-muted-foreground">from last month</span>
              </p>
            </CardContent>
          </Card>

          <Card className="analytics-card relative overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-0 bg-card/80 backdrop-blur-sm card-hover-effect">
            <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Orders
              </CardTitle>
              <div className="p-2 bg-emerald-500 rounded-lg pulse-glow">
                <ShoppingCart className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-foreground mb-1 counter-animation">
                {(overviewData?.summary?.totalOrders || 0).toLocaleString()}
              </div>
              <p className="text-xs flex items-center gap-1">
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    (overviewData?.summary?.orderGrowth || 0) >= 0
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
                      : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                  }`}
                >
                  {(overviewData?.summary?.orderGrowth || 0) >= 0 ? (
                    <TrendingUp className="h-3 w-3 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1" />
                  )}
                  {formatPercentage(overviewData?.summary?.orderGrowth)}
                </span>
                <span className="text-muted-foreground">from last month</span>
              </p>
            </CardContent>
          </Card>

          <Card className="analytics-card relative overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-0 bg-card/80 backdrop-blur-sm card-hover-effect">
            <div className="absolute inset-0 bg-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Users
              </CardTitle>
              <div className="p-2 bg-purple-500 rounded-lg pulse-glow">
                <Users className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-foreground mb-1 counter-animation">
                {(overviewData?.summary?.totalUsers || 0).toLocaleString()}
              </div>
              <p className="text-xs flex items-center gap-1">
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    (overviewData?.summary?.userGrowth || 0) >= 0
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
                      : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                  }`}
                >
                  {(overviewData?.summary?.userGrowth || 0) >= 0 ? (
                    <TrendingUp className="h-3 w-3 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1" />
                  )}
                  {formatPercentage(overviewData?.summary?.userGrowth)}
                </span>
                <span className="text-muted-foreground">from last month</span>
              </p>
            </CardContent>
          </Card>

          <Card className="analytics-card relative overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-0 bg-card/80 backdrop-blur-sm card-hover-effect">
            <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Avg Order Value
              </CardTitle>
              <div className="p-2 bg-orange-500 rounded-lg pulse-glow">
                <DollarSign className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-foreground mb-1 counter-animation">
                {formatCurrency(overviewData?.summary?.averageOrderValue)}
              </div>
              <p className="text-xs flex items-center gap-1">
                {avgLoading ? (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <div className="w-3 h-3 border-2 border-muted border-t-foreground rounded-full animate-spin"></div>
                    Loading...
                  </span>
                ) : (
                  <>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        (avgOrderValue?.growth || 0) >= 0
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      }`}
                    >
                      {(avgOrderValue?.growth || 0) >= 0 ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {formatPercentage(avgOrderValue?.growth)}
                    </span>
                    <span className="text-muted-foreground">
                      from last month
                    </span>
                  </>
                )}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Charts Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-foreground">
              Visual Analytics
            </h2>
            <p className="text-muted-foreground text-lg">
              Interactive charts and comprehensive data visualization
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-primary rounded-full shadow-sm"></div>
                <span className="font-medium">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-emerald-500 rounded-full shadow-sm"></div>
                <span className="font-medium">Growth</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-500 rounded-full shadow-sm"></div>
                <span className="font-medium">Performance</span>
              </div>
            </div>
            <button className="flex items-center gap-2 px-3 py-2 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors">
              <Eye className="h-4 w-4" />
              View Details
            </button>
          </div>
        </div>

        {/* Enhanced Charts Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Revenue Trends Chart */}
          <Card className="chart-container group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 bg-card/80 backdrop-blur-sm card-hover-effect">
            <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg"></div>
            <CardHeader className="relative z-10 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-white">
                  <div className="p-2 bg-primary rounded-lg shadow-lg bounce-subtle">
                    <LineChart className="h-5 w-5 text-primary-foreground" />
                  </div>
                  Revenue Trends
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-white/70 font-medium">
                    Live
                  </span>
                </div>
              </div>
              <p className="text-white/70 mt-2 text-sm">
                Monthly revenue performance with growth indicators
              </p>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="h-80 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueChartData} key={animationKey}>
                    <defs>
                      <linearGradient
                        id="revenueGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="hsl(var(--primary))"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="hsl(var(--primary))"
                          stopOpacity={0.05}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255, 255, 255, 0.2)"
                      strokeOpacity={0.8}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{
                        fontSize: 11,
                        fill: "rgba(255, 255, 255, 0.9)",
                      }}
                      axisLine={{
                        stroke: "rgba(255, 255, 255, 0.3)",
                        strokeWidth: 1,
                      }}
                      tickLine={{ stroke: "rgba(255, 255, 255, 0.3)" }}
                    />
                    <YAxis
                      tickFormatter={(value) =>
                        `${(value / 1000000).toFixed(1)}M`
                      }
                      tick={{
                        fontSize: 11,
                        fill: "rgba(255, 255, 255, 0.9)",
                      }}
                      axisLine={{
                        stroke: "rgba(255, 255, 255, 0.3)",
                        strokeWidth: 1,
                      }}
                      tickLine={{ stroke: "rgba(255, 255, 255, 0.3)" }}
                    />
                    <Tooltip
                      formatter={(value: number, name: string) => [
                        name === "revenue" ? formatCurrency(value) : value,
                        name === "revenue" ? "Revenue" : "Orders",
                      ]}
                      labelFormatter={(label) => `Month: ${label}`}
                      contentStyle={{
                        backgroundColor: "rgba(0, 0, 0, 0.8)",
                        border: "1px solid rgba(255, 255, 255, 0.2)",
                        borderRadius: "12px",
                        boxShadow:
                          "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                        backdropFilter: "blur(16px)",
                        color: "rgba(255, 255, 255, 0.9)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      fill="url(#revenueGradient)"
                      dot={{
                        fill: "hsl(var(--primary))",
                        strokeWidth: 3,
                        r: 5,
                        stroke: "hsl(var(--card))",
                      }}
                      activeDot={{
                        r: 8,
                        fill: "hsl(var(--primary))",
                        stroke: "hsl(var(--card))",
                        strokeWidth: 3,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Customer Distribution Pie Chart */}
          <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 bg-card/80 backdrop-blur-sm">
            <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg"></div>
            <CardHeader className="relative z-10 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-white">
                  <div className="p-2 bg-emerald-500 rounded-lg shadow-lg">
                    <PieChart className="h-5 w-5 text-white" />
                  </div>
                  Customer Distribution
                </CardTitle>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {customerRetentionChartData
                      .reduce((sum, item) => sum + item.value, 0)
                      .toLocaleString()}
                  </div>
                  <div className="text-xs text-white/70">Total Customers</div>
                </div>
              </div>
              <p className="text-white/70 mt-2 text-sm">
                New vs returning customer breakdown analysis
              </p>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="h-80 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <defs>
                      <linearGradient
                        id="newCustomersGradient"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop
                          offset="100%"
                          stopColor="#dc2626"
                          stopOpacity={0.8}
                        />
                      </linearGradient>
                      <linearGradient
                        id="returningCustomersGradient"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#047857" />
                      </linearGradient>
                    </defs>
                    <Pie
                      data={customerRetentionChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={140}
                      paddingAngle={3}
                      dataKey="value"
                      animationBegin={0}
                      animationDuration={1500}
                    >
                      {customerRetentionChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.name === "New Customers"
                              ? "url(#newCustomersGradient)"
                              : "url(#returningCustomersGradient)"
                          }
                          stroke="hsl(var(--card))"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [
                        value.toLocaleString(),
                        "Customers",
                      ]}
                      contentStyle={{
                        backgroundColor: "rgba(0, 0, 0, 0.8)",
                        border: "1px solid rgba(255, 255, 255, 0.2)",
                        borderRadius: "12px",
                        boxShadow:
                          "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                        backdropFilter: "blur(16px)",
                        color: "rgba(255, 255, 255, 0.9)",
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconType="circle"
                      wrapperStyle={{
                        paddingTop: "20px",
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "rgba(255, 255, 255, 0.9)",
                      }}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Peak Hours Analysis */}
        <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 bg-card/80 backdrop-blur-sm xl:col-span-2">
          <div className="absolute inset-0 bg-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg"></div>
          <CardHeader className="relative z-10 pb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-3 text-2xl font-bold text-foreground">
                  <div className="p-3 bg-purple-500 rounded-lg shadow-lg">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  Peak Hours Analysis
                </CardTitle>
                <p className="text-muted-foreground mt-2">
                  Hourly booking patterns and revenue distribution insights
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {peakHoursChartData.length > 0
                      ? Math.max(...peakHoursChartData.map((h) => h.bookings))
                      : 0}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Peak Bookings
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-600">
                    {peakHoursChartData.length > 0
                      ? formatCurrency(
                          Math.max(...peakHoursChartData.map((h) => h.revenue))
                        )
                      : formatCurrency(0)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Peak Revenue
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={peakHoursChartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <defs>
                    <linearGradient
                      id="bookingsGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.9} />
                      <stop
                        offset="95%"
                        stopColor="#8b5cf6"
                        stopOpacity={0.6}
                      />
                    </linearGradient>
                    <linearGradient
                      id="revenueGradient2"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.9} />
                      <stop
                        offset="95%"
                        stopColor="#10b981"
                        stopOpacity={0.6}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255, 255, 255, 0.2)"
                    strokeOpacity={0.8}
                  />
                  <XAxis
                    dataKey="hour"
                    tick={{
                      fontSize: 12,
                      fill: "rgba(255, 255, 255, 0.9)",
                    }}
                    axisLine={{
                      stroke: "rgba(255, 255, 255, 0.3)",
                      strokeWidth: 1,
                    }}
                    tickLine={{ stroke: "rgba(255, 255, 255, 0.3)" }}
                  />
                  <YAxis
                    tick={{
                      fontSize: 12,
                      fill: "rgba(255, 255, 255, 0.9)",
                    }}
                    axisLine={{
                      stroke: "rgba(255, 255, 255, 0.3)",
                      strokeWidth: 1,
                    }}
                    tickLine={{ stroke: "rgba(255, 255, 255, 0.3)" }}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      name === "revenue" ? formatCurrency(value) : value,
                      name === "revenue" ? "Revenue" : "Bookings",
                    ]}
                    contentStyle={{
                      backgroundColor: "rgba(0, 0, 0, 0.8)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      borderRadius: "12px",
                      boxShadow:
                        "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                      backdropFilter: "blur(16px)",
                      color: "rgba(255, 255, 255, 0.9)",
                    }}
                  />
                  <Bar
                    dataKey="bookings"
                    fill="url(#bookingsGradient)"
                    name="Bookings"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={60}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="url(#revenueGradient2)"
                    name="Revenue"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={60}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Movie Performance Chart */}
        <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 bg-card/80 backdrop-blur-sm xl:col-span-2">
          <div className="absolute inset-0 bg-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg"></div>
          <CardHeader className="relative z-10 pb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-3 text-2xl font-bold text-foreground">
                  <div className="p-3 bg-amber-500 rounded-lg shadow-lg">
                    <Film className="h-6 w-6 text-white" />
                  </div>
                  Top Movies Performance
                </CardTitle>
                <p className="text-muted-foreground mt-2">
                  Revenue performance and popularity metrics by movie title
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-600">
                    {moviePerformanceChartData.length}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Movies Tracked
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {formatCurrency(
                      moviePerformanceChartData.reduce(
                        (sum, movie) => sum + movie.revenue,
                        0
                      )
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Total Revenue
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={moviePerformanceChartData}
                  layout="horizontal"
                  margin={{ top: 20, right: 30, left: 80, bottom: 5 }}
                >
                  <defs>
                    <linearGradient
                      id="movieRevenueGradient"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.9} />
                      <stop
                        offset="95%"
                        stopColor="#d97706"
                        stopOpacity={0.7}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--muted))"
                    strokeOpacity={0.8}
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(value) =>
                      `${(value / 1000000).toFixed(1)}M`
                    }
                    tick={{
                      fontSize: 11,
                      fill: "hsl(var(--muted-foreground))",
                    }}
                    axisLine={{ stroke: "hsl(var(--border))", strokeWidth: 1 }}
                    tickLine={{ stroke: "hsl(var(--border))" }}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={100}
                    tick={{
                      fontSize: 11,
                      fill: "hsl(var(--muted-foreground))",
                    }}
                    axisLine={{ stroke: "hsl(var(--border))", strokeWidth: 1 }}
                    tickLine={{ stroke: "hsl(var(--border))" }}
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      formatCurrency(value),
                      "Revenue",
                    ]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      boxShadow:
                        "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
                      backdropFilter: "blur(16px)",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="url(#movieRevenueGradient)"
                    radius={[0, 8, 8, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Customer Retention Details */}
        {!retentionLoading && customerRetention && (
          <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1 border-0 bg-card/80 backdrop-blur-sm">
            <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg"></div>
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center gap-3 text-xl font-bold text-foreground">
                <div className="p-2 bg-blue-500 rounded-lg shadow-lg">
                  <Users className="h-5 w-5 text-white" />
                </div>
                Customer Retention Metrics
              </CardTitle>
              <p className="text-muted-foreground mt-1">
                Detailed customer behavior and loyalty insights
              </p>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center p-4 bg-card/60 rounded-xl border border-border hover:shadow-lg transition-all duration-300">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {formatPercentage(customerRetention.retentionRate)}
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Retention Rate
                  </p>
                  <div className="w-full bg-muted rounded-full h-2 mt-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                      style={{
                        width: `${customerRetention.retentionRate || 0}%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="text-center p-4 bg-card/60 rounded-xl border border-border hover:shadow-lg transition-all duration-300">
                  <div className="text-3xl font-bold text-foreground mb-2">
                    {(customerRetention.totalCustomers || 0).toLocaleString()}
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Total Customers
                  </p>
                  <div className="flex items-center justify-center mt-2 text-xs text-muted-foreground">
                    <Activity className="h-3 w-3 mr-1" />
                    Active Base
                  </div>
                </div>
                <div className="text-center p-4 bg-card/60 rounded-xl border border-border hover:shadow-lg transition-all duration-300">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {(customerRetention.newCustomers || 0).toLocaleString()}
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">
                    New Customers
                  </p>
                  <div className="flex items-center justify-center mt-2 text-xs text-blue-600">
                    <Zap className="h-3 w-3 mr-1" />
                    Recent Joins
                  </div>
                </div>
                <div className="text-center p-4 bg-card/60 rounded-xl border border-border hover:shadow-lg transition-all duration-300">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {(
                      customerRetention.returningCustomers || 0
                    ).toLocaleString()}
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Returning Customers
                  </p>
                  <div className="flex items-center justify-center mt-2 text-xs text-green-600">
                    <Star className="h-3 w-3 mr-1 fill-current" />
                    Loyal Base
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Enhanced Peak Hours Details */}
        {!peakHoursLoading && peakHours && peakHours.length > 0 && (
          <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1 border-0 bg-card/80 backdrop-blur-sm">
            <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg"></div>
            <CardHeader className="relative z-10">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500 rounded-lg shadow-lg">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">
                      Peak Hours Analysis
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      Hourly performance breakdown
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-purple-600">
                    {peakHours.length}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Hours Tracked
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="space-y-3">
                {peakHours.slice(0, 5).map((hour, index) => (
                  <div
                    key={hour.hour}
                    className="group/item flex items-center justify-between p-4 bg-card/60 rounded-xl border border-border hover:shadow-lg hover:bg-card/80 transition-all duration-300"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-lg ${
                            index === 0
                              ? "bg-yellow-500"
                              : index === 1
                              ? "bg-gray-500"
                              : index === 2
                              ? "bg-orange-500"
                              : "bg-purple-500"
                          }`}
                        >
                          {index + 1}
                        </div>
                        {index === 0 && (
                          <div className="absolute -top-1 -right-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-foreground text-lg">
                          {hour.hour || 0}:00 - {(hour.hour || 0) + 1}:00
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <span className="flex items-center gap-1">
                            <ShoppingCart className="h-3 w-3" />
                            {hour.totalBookings || 0} bookings
                          </span>
                          <span className="text-muted-foreground/50">•</span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3" />
                            Avg: {formatCurrency(hour.averageOrderValue)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-xl text-foreground group-hover/item:text-purple-600 transition-colors">
                        {formatCurrency(hour.totalRevenue)}
                      </div>
                      <div className="w-20 bg-muted rounded-full h-2 mt-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full transition-all duration-1000"
                          style={{
                            width: `${Math.min(
                              100,
                              (hour.totalRevenue /
                                Math.max(
                                  ...peakHours.map((h) => h.totalRevenue)
                                )) *
                                100
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Enhanced Top Movies Performance */}
        {!moviePerformanceLoading &&
          moviePerformance &&
          moviePerformance.length > 0 && (
            <Card className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1 border-0 bg-card/80 backdrop-blur-sm">
              <div className="absolute inset-0 bg-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-lg"></div>
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-500 rounded-lg shadow-lg">
                      <Film className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-foreground">
                        Top Movies Performance
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        Revenue leaders and audience favorites
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-amber-600">
                      {moviePerformance.length}
                    </div>
                    <div className="text-xs text-muted-foreground">Movies</div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="space-y-3">
                  {moviePerformance.slice(0, 10).map((movie, index) => (
                    <div
                      key={movie.movie_id}
                      className="group/item flex items-center justify-between p-4 bg-card/60 rounded-xl border border-border hover:shadow-lg hover:bg-card/80 transition-all duration-300"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-lg ${
                              index === 0
                                ? "bg-amber-500"
                                : index === 1
                                ? "bg-gray-500"
                                : index === 2
                                ? "bg-orange-500"
                                : "bg-blue-500"
                            }`}
                          >
                            {index + 1}
                          </div>
                          {index < 3 && (
                            <div className="absolute -top-1 -right-1">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-foreground text-lg truncate max-w-xs">
                            {movie.movie_name || "Unknown Movie"}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <ShoppingCart className="h-3 w-3" />
                              {movie.total_bookings || 0} bookings
                            </span>
                            <span className="text-muted-foreground/50">•</span>
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {movie.total_tickets || 0} tickets
                            </span>
                            <span className="text-muted-foreground/50">•</span>
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              {movie.average_rating?.toFixed(1) || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-xl text-foreground group-hover/item:text-amber-600 transition-colors">
                          {formatCurrency(movie.total_revenue)}
                        </div>
                        <div className="w-24 bg-muted rounded-full h-2 mt-2">
                          <div
                            className="bg-amber-500 h-2 rounded-full transition-all duration-1000"
                            style={{
                              width: `${Math.min(
                                100,
                                (movie.total_revenue /
                                  Math.max(
                                    ...moviePerformance.map(
                                      (m) => m.total_revenue
                                    )
                                  )) *
                                  100
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
      </div>
    </div>
  );
}
