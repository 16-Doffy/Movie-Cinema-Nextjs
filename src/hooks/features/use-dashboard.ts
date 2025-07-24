import { useQuery } from "@tanstack/react-query";
import { overviewApi } from "@/api/modules/overview";

// Dashboard data hook
export function useDashboard() {
  // Overview data query
  const {
    data: overviewData,
    isLoading: overviewLoading,
    error: overviewError,
    refetch: refetchOverview,
  } = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: overviewApi.getOverview,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Now showing movies query
  const {
    data: nowShowingMovies,
    isLoading: nowShowingLoading,
    error: nowShowingError,
  } = useQuery({
    queryKey: ["dashboard-now-showing"],
    queryFn: overviewApi.getNowShowing,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  // Top movies query
  const {
    data: topMovies,
    isLoading: topMoviesLoading,
    error: topMoviesError,
  } = useQuery({
    queryKey: ["dashboard-top-movies"],
    queryFn: overviewApi.getTopMovies,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Calculate growth percentages (mock for now, can be enhanced with historical data)
  const calculateGrowth = (
    current: number,
    previous: number = current * 0.9
  ) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  // Format dashboard stats
  const dashboardStats = overviewData
    ? [
        {
          title: "Total Revenue",
          value: `${overviewData.summary.totalRevenue.toLocaleString(
            "vi-VN"
          )} đ`,
          change: `${calculateGrowth(overviewData.summary.totalRevenue).toFixed(
            1
          )}%`,
          changeType:
            calculateGrowth(overviewData.summary.totalRevenue) >= 0
              ? ("positive" as const)
              : ("negative" as const),
          icon: "DollarSign",
          color: "from-emerald-500 to-emerald-600",
          bgColor: "from-emerald-50 to-emerald-100",
          description: "This month",
        },
        {
          title: "Tickets Sold",
          value: overviewData.summary.ticketsSold.toLocaleString(),
          change: `${calculateGrowth(overviewData.summary.ticketsSold).toFixed(
            1
          )}%`,
          changeType:
            calculateGrowth(overviewData.summary.ticketsSold) >= 0
              ? ("positive" as const)
              : ("negative" as const),
          icon: "Ticket",
          color: "from-blue-500 to-blue-600",
          bgColor: "from-blue-50 to-blue-100",
          description: "This month",
        },
        {
          title: "Total Customers",
          value: overviewData.summary.totalCustomers.toLocaleString(),
          change: `${calculateGrowth(
            overviewData.summary.totalCustomers
          ).toFixed(1)}%`,
          changeType:
            calculateGrowth(overviewData.summary.totalCustomers) >= 0
              ? ("positive" as const)
              : ("negative" as const),
          icon: "Users",
          color: "from-green-500 to-green-600",
          bgColor: "from-green-50 to-green-100",
          description: "Registered users",
        },
        {
          title: "Active Movies",
          value: overviewData.summary.activeMovies.toString(),
          change: "+2",
          changeType: "positive" as const,
          icon: "Film",
          color: "from-purple-500 to-purple-600",
          bgColor: "from-purple-50 to-purple-100",
          description: "Currently showing",
        },
      ]
    : [];

  // Format recent activity from top movies and customers
  const recentActivity = [
    ...(topMovies?.slice(0, 3).map((movie, index) => ({
      title: `Top Movie: ${movie.movieName}`,
      description: `Revenue: ${movie.totalRevenue.toLocaleString(
        "vi-VN"
      )} VND | Tickets: ${movie.ticketsSold}`,
      time: `${index + 1} hour${index > 0 ? "s" : ""} ago`,
      type: "movie" as const,
    })) || []),
    ...(overviewData?.reports.topCustomersByBookings
      .slice(0, 2)
      .map((customer, index) => ({
        title: `Top Customer: ${customer.username}`,
        description: `Orders: ${
          customer.totalOrders
        } | Spent: ${customer.totalSpent.toLocaleString("vi-VN")} VND`,
        time: `${index + 2} hour${index > 0 ? "s" : ""} ago`,
        type: "customer" as const,
      })) || []),
  ];

  // Format popular movies from now showing
  const popularMovies =
    nowShowingMovies?.slice(0, 4).map((movie, index) => ({
      title: movie.name,
      bookings: Math.floor(Math.random() * 200) + 50, // Mock data for now
      rating: (Math.random() * 1 + 4).toFixed(1), // Mock rating
      duration: movie.duration,
      director: movie.director,
    })) || [];

  return {
    // Data
    overviewData,
    nowShowingMovies,
    topMovies,
    dashboardStats,
    recentActivity,
    popularMovies,

    // Loading states
    isLoading: overviewLoading || nowShowingLoading || topMoviesLoading,
    overviewLoading,
    nowShowingLoading,
    topMoviesLoading,

    // Errors
    error: overviewError || nowShowingError || topMoviesError,
    overviewError,
    nowShowingError,
    topMoviesError,

    // Actions
    refetchOverview,
  };
}
