import { fetcher, buildUrl, handleApiError, authApi } from "../index";

export interface OverviewSummary {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  totalMovies: number;
  totalBookings: number;
  totalTickets: number;
  averageOrderValue: number;
  revenueGrowth: number;
  orderGrowth: number;
  userGrowth: number;
}

export interface RevenueByMonth {
  month: string;
  revenue: number;
  orders: number;
}

export interface TopMovie {
  movie_id: number;
  movie_name: string;
  total_revenue: number;
  total_bookings: number;
  total_tickets: number;
}

export interface TopUser {
  user_id: string;
  username: string;
  email: string;
  total_spent: number;
  total_orders: number;
}

export interface OverviewReports {
  revenueByMonth: RevenueByMonth[];
  topMovies: TopMovie[];
  topUsers: TopUser[];
}

export interface OverviewResponse {
  summary: OverviewSummary;
  reports: OverviewReports;
}

export interface AverageOrderValueResponse {
  currentMonth: {
    averageOrderValue: number;
    totalOrders: number;
    totalRevenue: number;
  };
  previousMonth: {
    averageOrderValue: number;
    totalOrders: number;
    totalRevenue: number;
  };
  growth: number;
}

export interface CustomerRetentionResponse {
  totalCustomers: number;
  returningCustomers: number;
  retentionRate: number;
  newCustomers: number;
  lostCustomers: number;
}

export interface PeakHoursAnalysis {
  hour: number;
  totalBookings: number;
  totalRevenue: number;
  averageOrderValue: number;
}

export interface MoviePerformance {
  movie_id: number;
  movie_name: string;
  total_revenue: number;
  total_bookings: number;
  total_tickets: number;
  average_rating: number;
  total_shows: number;
  occupancy_rate: number;
}

export interface NowShowingMovie {
  id: number;
  name: string;
  content: string;
  director: string;
  duration: number;
  from_date: string; // API returns string dates
  to_date: string;
  production_company: string;
  thumbnail: string;
  banner: string;
  limited_age?: string;
  trailer?: string;
  nation?: string;
  gernes?: Array<{ id: number; genre_name: string }>;
  actors?: Array<{ id: number; name: string }>;
  versions?: Array<{ id: number; name: string }>;
}

export const overviewApi = {
  // Get overview dashboard data - GET /overview
  async getOverview(): Promise<OverviewResponse> {
    try {
      return await fetcher(buildUrl("/overview"), {}, { auth: true });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get average order value - GET /overview/average-order-value
  async getAverageOrderValue(): Promise<AverageOrderValueResponse> {
    try {
      return await fetcher(
        buildUrl("/overview/average-order-value"),
        {},
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get customer retention rate - GET /overview/customer-retention
  async getCustomerRetention(): Promise<CustomerRetentionResponse> {
    try {
      return await fetcher(
        buildUrl("/overview/customer-retention"),
        {},
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get peak hours analysis - GET /overview/peak-hours-analysis
  async getPeakHoursAnalysis(): Promise<PeakHoursAnalysis[]> {
    try {
      return await fetcher(
        buildUrl("/overview/peak-hours-analysis"),
        {},
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get movie performance analysis - GET /overview/movie-performance
  async getMoviePerformance(): Promise<MoviePerformance[]> {
    try {
      return await fetcher(
        buildUrl("/overview/movie-performance"),
        {},
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get now showing movies - GET /overview/now-showing
  async getNowShowingMovies(): Promise<NowShowingMovie[]> {
    try {
      return await fetcher(
        buildUrl("/overview/now-showing"),
        {},
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
