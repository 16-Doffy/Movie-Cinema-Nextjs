"use client";

import { Users, UserCheck, UserX, TrendingUp } from "lucide-react";
import { UserStats } from "@/api/types";

interface UserManagementStatsProps {
  stats?: UserStats;
  isLoading: boolean;
  meta?: any;
}

export default function UserManagementStats({
  stats,
  isLoading,
  meta,
}: UserManagementStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-700/30 rounded-xl p-6 animate-pulse"
          >
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-4 w-20 bg-gray-600/50 rounded"></div>
                <div className="h-8 w-16 bg-gray-600/50 rounded"></div>
              </div>
              <div className="h-12 w-12 bg-gray-600/50 rounded-full"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Users",
      value: meta?.total ?? 0,
      icon: Users,
      color: "blue",
      bgGradient: "from-blue-500/20 to-blue-600/20",
      borderColor: "border-blue-500/30",
      iconColor: "text-blue-400",
      textColor: "text-blue-300",
    },
    {
      label: "Active Users",
      value: meta?.accountActivity ?? 0,
      icon: UserCheck,
      color: "green",
      bgGradient: "from-green-500/20 to-green-600/20",
      borderColor: "border-green-500/30",
      iconColor: "text-green-400",
      textColor: "text-green-300",
    },
    {
      label: "Inactive Users",
      value: meta?.accountInactivity ?? 0,
      icon: UserX,
      color: "red",
      bgGradient: "from-red-500/20 to-red-600/20",
      borderColor: "border-red-500/30",
      iconColor: "text-red-400",
      textColor: "text-red-300",
    },
    {
      label: "New Users (This Month)",
      value: meta?.newUsersThisMonth ?? 0,
      icon: TrendingUp,
      color: "purple",
      bgGradient: "from-purple-500/20 to-purple-600/20",
      borderColor: "border-purple-500/30",
      iconColor: "text-purple-400",
      textColor: "text-purple-300",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className={`bg-gradient-to-br ${stat.bgGradient} backdrop-blur-sm border ${stat.borderColor} rounded-xl p-6 transition-all duration-300 hover:shadow-lg hover:scale-105 hover:border-opacity-50`}
          >
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className={`text-sm font-medium ${stat.textColor}`}>
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-white">
                  {stat.value.toLocaleString()}
                </p>
              </div>
              <div
                className={`p-3 bg-gray-800/30 rounded-full ${stat.iconColor}`}
              >
                <Icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
