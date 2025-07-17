import { useQuery } from "@tanstack/react-query";
import {
  overviewApi,
  OverviewResponse,
  AverageOrderValueResponse,
  CustomerRetentionResponse,
  PeakHoursAnalysis,
  MoviePerformance,
} from "@/api/modules/overview";

export const useOverview = () => {
  // Get overview dashboard data
  const useOverviewData = () => {
    return useQuery({
      queryKey: ["overview"],
      queryFn: overviewApi.getOverview,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchInterval: 5 * 60 * 1000, // Auto-refresh every 5 minutes
    });
  };

  // Get average order value
  const useAverageOrderValue = () => {
    return useQuery({
      queryKey: ["overview", "averageOrderValue"],
      queryFn: overviewApi.getAverageOrderValue,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  // Get customer retention
  const useCustomerRetention = () => {
    return useQuery({
      queryKey: ["overview", "customerRetention"],
      queryFn: overviewApi.getCustomerRetention,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  // Get peak hours analysis
  const usePeakHoursAnalysis = () => {
    return useQuery({
      queryKey: ["overview", "peakHours"],
      queryFn: overviewApi.getPeakHoursAnalysis,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  // Get movie performance
  const useMoviePerformance = () => {
    return useQuery({
      queryKey: ["overview", "moviePerformance"],
      queryFn: overviewApi.getMoviePerformance,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  return {
    useOverviewData,
    useAverageOrderValue,
    useCustomerRetention,
    usePeakHoursAnalysis,
    useMoviePerformance,
  };
};

export default useOverview; 