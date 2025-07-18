"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { TrendingUp, TrendingDown, Eye, Star, Activity } from "lucide-react";
import {
  DASHBOARD_STATS,
  ADMIN_QUICK_ACTIONS,
  RECENT_ACTIVITY,
  POPULAR_MOVIES,
} from "@/constants/admin";
import { useAdminContext } from "@/contexts/AdminContext";

// Dashboard Header Component
function DashboardHeader() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-card via-card to-card/95 border border-border/50 shadow-xl">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="relative p-8">
        <div className="flex items-center justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg">
                <Activity className="w-8 h-8 text-primary" />
              </div>

              <div>
                <h1 className="text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Admin Dashboard
                </h1>
                <p className="text-lg text-muted-foreground mt-1">
                  Welcome to the TixCiné management portal
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>System Online</span>
              </div>
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4" />
                <span>Real-time Data</span>
              </div>
              <div className="flex items-center space-x-2">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ stat, index }: { stat: any; index: number }) {
  const Icon = stat.icon;

  return (
    <div
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-card via-card to-card/95 border border-border/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 hover:-translate-y-1"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Background gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
      />

      <div className="relative p-6">
        <div className="flex items-center justify-between mb-4">
          <div
            className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-1 text-sm">
            {stat.changeType === "positive" ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span
              className={`font-semibold ${
                stat.changeType === "positive"
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              {stat.change}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            {stat.title}
          </p>
          <p className="text-3xl font-bold text-foreground">{stat.value}</p>
          <p className="text-xs text-muted-foreground">{stat.description}</p>
        </div>
      </div>
    </div>
  );
}

// Stats Grid Component
function StatsGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {DASHBOARD_STATS.map((stat, index) => (
        <StatCard key={stat.title} stat={stat} index={index} />
      ))}
    </div>
  );
}

// Quick Action Card Component
function QuickActionCard({ action, index }: { action: any; index: number }) {
  const Icon = action.icon;

  return (
    <a
      href={action.href}
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-card via-card to-card/95 border border-border/50 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all duration-300 hover:scale-105 hover:-translate-y-1"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Background gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${action.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
      />

      <div className="relative p-6">
        <div className="flex items-center justify-between mb-4">
          <div
            className={`p-3 rounded-xl bg-gradient-to-br ${action.color} shadow-lg group-hover:shadow-xl transition-shadow duration-300`}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-primary/10 text-primary">
              {action.badge}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
            {action.title}
          </h3>
          <p className="text-sm text-muted-foreground">{action.description}</p>
        </div>
      </div>
    </a>
  );
}

// Quick Actions Section Component
function QuickActionsSection() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <svg
              className="w-6 h-6 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            Quick Actions
          </h2>
          <p className="text-muted-foreground mt-1">
            Manage your cinema operations efficiently
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {ADMIN_QUICK_ACTIONS.map((action, index) => (
          <QuickActionCard key={action.title} action={action} index={index} />
        ))}
      </div>
    </div>
  );
}

// Activity Item Component
function ActivityItem({ activity, index }: { activity: any; index: number }) {
  return (
    <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
      <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">{activity.title}</p>
        <p className="text-xs text-muted-foreground">{activity.description}</p>
        <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
      </div>
    </div>
  );
}

// Recent Activity Section Component
function RecentActivitySection() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Eye className="w-5 h-5 text-primary" />
          Recent Activity
        </h2>
      </div>
      <div className="bg-card rounded-lg border border-border p-6 space-y-4">
        {RECENT_ACTIVITY.map((activity, index) => (
          <ActivityItem key={index} activity={activity} index={index} />
        ))}
      </div>
    </div>
  );
}

// Movie Item Component
function MovieItem({ movie, index }: { movie: any; index: number }) {
  return (
    <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
      <div className="w-12 h-16 bg-muted rounded-lg flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {movie.title}
        </p>
        <p className="text-xs text-muted-foreground">
          {movie.genre} • {movie.duration}
        </p>
        <div className="flex items-center space-x-1 mt-1">
          <Star className="w-3 h-3 text-yellow-500 fill-current" />
          <span className="text-xs text-muted-foreground">{movie.rating}</span>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-primary">
          {movie.tickets} tickets
        </p>
      </div>
    </div>
  );
}

// Popular Movies Section Component
function PopularMoviesSection() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Star className="w-5 h-5 text-primary" />
          Popular Movies
        </h2>
      </div>
      <div className="bg-card rounded-lg border border-border p-6 space-y-4">
        {POPULAR_MOVIES.map((movie, index) => (
          <MovieItem key={index} movie={movie} index={index} />
        ))}
      </div>
    </div>
  );
}

// Dashboard Content Component
function DashboardContent() {
  return (
    <div className="space-y-8">
      <DashboardHeader />
      <StatsGrid />
      <QuickActionsSection />

      {/* Recent Activity and Popular Movies Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <RecentActivitySection />
        <PopularMoviesSection />
      </div>
    </div>
  );
}

// Main Dashboard Component
export default function AdminDashboard() {
  const { user, canAccessDashboard } = useAdminContext();
  const router = useRouter();

  useEffect(() => {
    // Redirect employees/staff to employee-booking
    if (user && user.role === "employee") {
      router.push("/admin/employee-booking");
      return;
    }

    // Show permission denied if not admin
    if (user && !canAccessDashboard) {
      router.push("/admin/employee-booking");
      return;
    }
  }, [user, canAccessDashboard, router]);

  // Don't render dashboard for non-admin users
  if (user && user.role !== "admin") {
    return null;
  }

  return <DashboardContent />;
}
