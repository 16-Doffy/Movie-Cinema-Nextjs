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
} from "recharts";

export default function AnalyticsPage() {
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

  // Chart colors
  const COLORS = {
    primary: "#3b82f6",
    secondary: "#10b981",
    accent: "#f59e0b",
    danger: "#ef4444",
    purple: "#8b5cf6",
    pink: "#ec4899",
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
      <div className="flex items-center justify-center h-64">
        <Spinner />
      </div>
    );
  }

  if (overviewError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800">
          <strong>Error loading analytics:</strong> {overviewError.message}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-2 text-gray-600">
          View detailed reports, revenue analytics, and performance metrics.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(overviewData?.summary?.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              <span
                className={`inline-flex items-center ${
                  (overviewData?.summary?.revenueGrowth || 0) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {(overviewData?.summary?.revenueGrowth || 0) >= 0 ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1" />
                )}
                {formatPercentage(overviewData?.summary?.revenueGrowth)} from
                last month
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(overviewData?.summary?.totalOrders || 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <span
                className={`inline-flex items-center ${
                  (overviewData?.summary?.orderGrowth || 0) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {(overviewData?.summary?.orderGrowth || 0) >= 0 ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1" />
                )}
                {formatPercentage(overviewData?.summary?.orderGrowth)} from last
                month
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(overviewData?.summary?.totalUsers || 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <span
                className={`inline-flex items-center ${
                  (overviewData?.summary?.userGrowth || 0) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {(overviewData?.summary?.userGrowth || 0) >= 0 ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1" />
                )}
                {formatPercentage(overviewData?.summary?.userGrowth)} from last
                month
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg Order Value
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(overviewData?.summary?.averageOrderValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {avgLoading ? (
                "Loading..."
              ) : (
                <span
                  className={`inline-flex items-center ${
                    (avgOrderValue?.growth || 0) >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {(avgOrderValue?.growth || 0) >= 0 ? (
                    <TrendingUp className="h-3 w-3 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1" />
                  )}
                  {formatPercentage(avgOrderValue?.growth)} from last month
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Visual Analytics</h2>
          <p className="text-gray-600">
            Interactive charts and data visualization
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Primary</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Secondary</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span>Accent</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trends Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="h-5 w-5 text-blue-600" />
              Revenue Trends
            </CardTitle>
            <p className="text-sm text-gray-500">
              Monthly revenue performance over time
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsLineChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    axisLine={{ stroke: "#e0e0e0" }}
                  />
                  <YAxis
                    tickFormatter={(value) =>
                      `${(value / 1000000).toFixed(1)}M`
                    }
                    tick={{ fontSize: 12 }}
                    axisLine={{ stroke: "#e0e0e0" }}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      name === "revenue" ? formatCurrency(value) : value,
                      name === "revenue" ? "Revenue" : "Orders",
                    ]}
                    labelFormatter={(label) => `Month: ${label}`}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e0e0e0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke={COLORS.primary}
                    strokeWidth={3}
                    dot={{ fill: COLORS.primary, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: COLORS.primary }}
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Customer Retention Pie Chart */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-green-600" />
              Customer Distribution
            </CardTitle>
            <p className="text-sm text-gray-500">
              New vs returning customer breakdown
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={customerRetentionChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {customerRetentionChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [
                      value.toLocaleString(),
                      "Customers",
                    ]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e0e0e0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Peak Hours Chart */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            Peak Hours Analysis
          </CardTitle>
          <p className="text-sm text-gray-500">
            Hourly booking patterns and revenue distribution
          </p>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peakHoursChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="hour"
                  tick={{ fontSize: 12 }}
                  axisLine={{ stroke: "#e0e0e0" }}
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  axisLine={{ stroke: "#e0e0e0" }}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    name === "revenue" ? formatCurrency(value) : value,
                    name === "revenue" ? "Revenue" : "Bookings",
                  ]}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e0e0e0",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                />
                <Bar
                  dataKey="bookings"
                  fill={COLORS.primary}
                  name="Bookings"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="revenue"
                  fill={COLORS.secondary}
                  name="Revenue"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Movie Performance Chart */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Film className="h-5 w-5 text-yellow-600" />
            Top Movies Performance
          </CardTitle>
          <p className="text-sm text-gray-500">
            Revenue performance by movie title
          </p>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moviePerformanceChartData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  type="number"
                  tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                  tick={{ fontSize: 12 }}
                  axisLine={{ stroke: "#e0e0e0" }}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={120}
                  tick={{ fontSize: 12 }}
                  axisLine={{ stroke: "#e0e0e0" }}
                />
                <Tooltip
                  formatter={(value: number) => [
                    formatCurrency(value),
                    "Revenue",
                  ]}
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e0e0e0",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                />
                <Bar
                  dataKey="revenue"
                  fill={COLORS.accent}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Customer Retention */}
      {!retentionLoading && customerRetention && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Customer Retention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {formatPercentage(customerRetention.retentionRate)}
                </div>
                <p className="text-sm text-muted-foreground">Retention Rate</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {(customerRetention.totalCustomers || 0).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">Total Customers</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {(customerRetention.newCustomers || 0).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">New Customers</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {(customerRetention.returningCustomers || 0).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground">
                  Returning Customers
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Peak Hours Analysis */}
      {!peakHoursLoading && peakHours && peakHours.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Peak Hours Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {peakHours.slice(0, 5).map((hour, index) => (
                <div
                  key={hour.hour}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium">
                        {hour.hour || 0}:00 - {(hour.hour || 0) + 1}:00
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {hour.totalBookings || 0} bookings
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {formatCurrency(hour.totalRevenue)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Avg: {formatCurrency(hour.averageOrderValue)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Movies Performance */}
      {!moviePerformanceLoading &&
        moviePerformance &&
        moviePerformance.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Film className="h-5 w-5" />
                Top Movies Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {moviePerformance.slice(0, 10).map((movie, index) => (
                  <div
                    key={movie.movie_id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center text-sm font-medium text-yellow-600">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">
                          {movie.movie_name || "Unknown Movie"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {movie.total_bookings || 0} bookings •{" "}
                          {movie.total_tickets || 0} tickets
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        {formatCurrency(movie.total_revenue)}
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        {movie.average_rating?.toFixed(1) || "N/A"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  );
}
