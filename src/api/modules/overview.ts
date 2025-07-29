import { fetcher } from "../utils";

// Types based on your NestJS backend DTOs
export interface OverviewSummary {
  totalRevenue: number;
  ticketsSold: number;
  totalCustomers: number;
  activeMovies: number;
}

export interface TicketTypeSale {
  ticketName: string;
  audienceType: string;
  totalSold: number;
  totalRevenue: number;
}

export interface BestSellingCombo {
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export interface TimeSlotReport {
  hour: number;
  timeSlot: string;
  ticketsSold: number;
  revenue: number;
}

export interface PeakHoursRevenue {
  category: string;
  totalRevenue: number;
  totalTickets: number;
  averageRevenuePerHour: number;
}

export interface TopMovie {
  movieName: string;
  director: string;
  duration: number;
  thumbnail: string;
  trailer: string;
  description: string;
  ticketsSold: number;
  totalRevenue: number;
}

export interface TopCustomer {
  username: string;
  email: string;
  avatar: string;
  totalOrders: number;
  totalTickets: number;
  totalSpent: number;
}

export interface NowShowingMovie {
  id: number;
  name: string;
  director: string;
  duration: number;
  thumbnail: string;
  trailer: string;
  description: string;
}

export interface OverviewReports {
  ticketTypeSales: TicketTypeSale[];
  bestSellingCombo: BestSellingCombo[];
  timeSlotReport: TimeSlotReport[];
  revenueByPeakHours: PeakHoursRevenue[];
  topMoviesByRevenue: TopMovie[];
  topCustomersByBookings: TopCustomer[];
}

export interface OverviewResponse {
  summary: OverviewSummary;
  reports: OverviewReports;
}

export interface RevenueGrowth {
  currentPeriod: number;
  previousPeriod: number;
  growthPercentage: number;
}

export interface CustomerRetention {
  retentionRate: number;
  returningCustomers: number;
  totalCustomers: number;
}

export interface PeakHoursAnalysis {
  peakHour: number;
  peakRevenue: number;
  averageHourlyRevenue: number;
}

export interface MoviePerformance {
  totalMovies: number;
  activeMovies: number;
  averageRevenue: number;
}

// Overview API functions
export const overviewApi = {
  // Get complete overview data
  async getOverview(): Promise<OverviewResponse> {
    return fetcher("/overview");
  },

  // Get top movies by revenue
  async getTopMovies(): Promise<TopMovie[]> {
    return fetcher("/overview/top-movies");
  },

  // Get now showing movies
  async getNowShowing(): Promise<NowShowingMovie[]> {
    return fetcher("/overview/now-showing");
  },

  // Get average order value
  async getAverageOrderValue(): Promise<number> {
    return fetcher("/overview/average-order-value");
  },

  // Get customer retention rate
  async getCustomerRetention(): Promise<CustomerRetention> {
    return fetcher("/overview/customer-retention");
  },

  // Get peak hours analysis
  async getPeakHoursAnalysis(): Promise<PeakHoursAnalysis> {
    return fetcher("/overview/peak-hours-analysis");
  },

  // Get movie performance analysis
  async getMoviePerformance(): Promise<MoviePerformance> {
    return fetcher("/overview/movie-performance");
  },
};
