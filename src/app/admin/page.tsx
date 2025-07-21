"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  TrendingDown,
  Eye,
  Star,
  Activity,
  Film,
  Ticket,
  Users,
  ShoppingCart,
  Calendar,
  Building,
  Package,
  Tag,
  BarChart3,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { ADMIN_QUICK_ACTIONS } from "@/constants/admin";
import { useAdminContext } from "@/contexts/AdminContext";
import { useDashboard } from "@/hooks/features/use-dashboard";
import { staggeredAnimations } from "@/utils/animationUtils";

// Dashboard Header Component
function DashboardHeader() {
  return (
    <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl animate-fade-in-up">
      <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
      {/* Subtle moving grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(90deg, currentColor 1px, transparent 1px), linear-gradient(currentColor 1px, transparent 1px)`,
          backgroundSize: "20px 20px",
          animation: "grid-move 20s linear infinite",
        }}
      />

      <div className="relative p-8 md:p-12 group">
        <div className="flex items-center justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2">
                  Admin Dashboard
                </h1>
                <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 mt-2">
                  Welcome to the TixCiné management portal - orchestrate your
                  cinema operations with cinematic elegance
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-8 text-sm text-muted-foreground animate-fade-in-up animation-delay-600">
              <div className="flex items-center space-x-2">
                <div className="p-1 bg-blue-500/20 rounded-lg">
                  <svg
                    className="w-4 h-4 text-blue-400"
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
                </div>
                <span className="font-medium">
                  Last updated: {new Date().toLocaleTimeString()}
                </span>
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
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "DollarSign":
        return "💰";
      case "Ticket":
        return "🎫";
      case "Users":
        return "👥";
      case "Film":
        return "🎬";
      default:
        return "📊";
    }
  };

  return (
    <div
      className="group relative overflow-hidden rounded-2xl glass-effect-strong border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10"
      style={staggeredAnimations.fadeIn(index, 100)}
    >
      {/* Enhanced Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
      <div
        className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}
      />
      {/* Animated border gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse" />

      <div className="relative p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div
            className={`relative p-4 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg group-hover:shadow-xl transition-all duration-300`}
          >
            <div className="absolute inset-0 bg-white/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative text-3xl">{getIcon(stat.icon)}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <div
              className={`p-1 rounded-lg ${
                stat.changeType === "positive"
                  ? "bg-emerald-500/20"
                  : "bg-red-500/20"
              }`}
            >
              {stat.changeType === "positive" ? (
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
            </div>
            <span
              className={`font-bold ${
                stat.changeType === "positive"
                  ? "text-emerald-400"
                  : "text-red-400"
              }`}
            >
              {stat.change}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            {stat.title}
          </p>
          <p className="text-4xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
            {stat.value}
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {stat.description}
          </p>
        </div>
      </div>
    </div>
  );
}

// Stats Grid Component
function StatsGrid({ stats }: { stats: any[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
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
      className="group relative overflow-hidden rounded-2xl glass-effect-strong border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl hover:border-primary/40 transition-all duration-300 hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/15"
      style={staggeredAnimations.fadeIn(index, 100)}
    >
      {/* Enhanced Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
      <div
        className={`absolute inset-0 bg-gradient-to-br ${action.bgColor} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}
      />
      {/* Animated border effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse" />

      <div className="relative p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div
            className={`relative p-4 rounded-xl bg-gradient-to-br ${action.color} shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110`}
          >
            <div className="absolute inset-0 bg-white/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <Icon className="relative w-7 h-7 text-white" />
          </div>
          <div className="flex items-center">
            <div className="p-1 bg-muted/20 rounded-lg group-hover:bg-primary/20 transition-colors duration-300">
              <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors duration-300" />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors duration-300">
            {action.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors duration-300">
            {action.description}
          </p>
        </div>
      </div>
    </a>
  );
}

// Quick Actions Section Component
function QuickActionsSection() {
  const quickActions = [
    {
      title: "Movie Management",
      description: "Add, edit, and manage movie listings with precision",
      href: "/admin/movies",
      icon: Film,
      color: "from-purple-500 to-purple-600",
      bgColor: "from-purple-50 to-purple-100",
    },
    {
      title: "Schedule Management",
      description: "Orchestrate movie schedules and showtimes elegantly",
      href: "/admin/schedules",
      icon: Calendar,
      color: "from-blue-500 to-blue-600",
      bgColor: "from-blue-50 to-blue-100",
    },
    {
      title: "Ticket Management",
      description: "View and manage ticket bookings seamlessly",
      href: "/admin/ticketmanagement",
      icon: Ticket,
      color: "from-emerald-500 to-emerald-600",
      bgColor: "from-emerald-50 to-emerald-100",
    },
    {
      title: "Order Management",
      description: "Manage food & beverage orders efficiently",
      href: "/admin/orders",
      icon: ShoppingCart,
      color: "from-orange-500 to-orange-600",
      bgColor: "from-orange-50 to-orange-100",
    },
    {
      title: "Cinema Rooms",
      description: "Manage cinema rooms and seating arrangements",
      href: "/admin/cinema-rooms",
      icon: Building,
      color: "from-indigo-500 to-indigo-600",
      bgColor: "from-indigo-50 to-indigo-100",
    },
    {
      title: "Product Management",
      description: "Manage food & beverage product catalog",
      href: "/admin/products",
      icon: Package,
      color: "from-pink-500 to-pink-600",
      bgColor: "from-pink-50 to-pink-100",
    },
    {
      title: "Promotions",
      description: "Manage promotional campaigns and offers",
      href: "/admin/promotions",
      icon: Tag,
      color: "from-red-500 to-red-600",
      bgColor: "from-red-50 to-red-100",
    },
    {
      title: "Advanced Analytics",
      description: "Detailed reports and business insights",
      href: "/admin/analytics",
      icon: BarChart3,
      color: "from-emerald-500 to-emerald-600",
      bgColor: "from-emerald-50 to-emerald-100",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl animate-fade-in animation-delay-600">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5" />
        <div className="relative p-6 md:p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-xl">
                  <svg
                    className="w-7 h-7 text-primary"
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
                </div>
                Quick Actions
              </h2>
              <p className="text-muted-foreground mt-2 text-lg">
                Access all management sections with cinematic efficiency
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickActions.map((action, index) => (
          <QuickActionCard key={action.title} action={action} index={index} />
        ))}
      </div>
    </div>
  );
}

// Activity Item Component
function ActivityItem({ activity, index }: { activity: any; index: number }) {
  return (
    <div
      className="flex items-start space-x-4 p-4 rounded-xl hover:bg-primary/5 transition-all duration-300 border border-transparent hover:border-primary/20 group"
      style={staggeredAnimations.fadeIn(index, 100)}
    >
      <div className="relative">
        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-primary to-primary/80 mt-2 flex-shrink-0 shadow-lg shadow-primary/50" />
        <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-20" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
          {activity.title}
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {activity.description}
        </p>
        <p className="text-xs text-muted-foreground mt-2 font-medium">
          {activity.time}
        </p>
      </div>
    </div>
  );
}

// Recent Activity Section Component
function RecentActivitySection({ activities }: { activities: any[] }) {
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl animate-fade-in animation-delay-800">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5" />
        <div className="relative p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-xl">
                <Eye className="w-6 h-6 text-primary" />
              </div>
              Recent Activity
            </h2>
          </div>
        </div>
      </div>

      <div className="glass-effect-strong border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl rounded-2xl p-6 md:p-8 space-y-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 rounded-2xl" />
        <div className="relative">
          {activities.map((activity, index) => (
            <ActivityItem key={index} activity={activity} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

// Movie Item Component
function MovieItem({ movie, index }: { movie: any; index: number }) {
  return (
    <div
      className="flex items-center space-x-4 p-4 rounded-xl hover:bg-primary/5 transition-all duration-300 border border-transparent hover:border-primary/20 group"
      style={staggeredAnimations.fadeIn(index, 100)}
    >
      <div className="relative">
        <div className="w-16 h-20 bg-gradient-to-br from-muted to-muted/80 rounded-lg flex-shrink-0 shadow-lg border border-border/50 group-hover:shadow-xl group-hover:border-primary/30 transition-all duration-300" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors duration-300">
          {movie.title}
        </p>
        <p className="text-sm text-muted-foreground">
          {movie.director} • {movie.duration}min
        </p>
        <div className="flex items-center space-x-2 mt-2">
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm text-muted-foreground font-medium">
              {movie.rating}
            </span>
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="px-3 py-1 rounded-lg bg-primary/10 border border-primary/30">
          <p className="text-sm font-bold text-primary">{movie.bookings}</p>
          <p className="text-xs text-muted-foreground">bookings</p>
        </div>
      </div>
    </div>
  );
}

// Popular Movies Section Component
function PopularMoviesSection({ movies }: { movies: any[] }) {
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl animate-fade-in animation-delay-1000">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5" />
        <div className="relative p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-xl">
                <Star className="w-6 h-6 text-primary" />
              </div>
              Now Showing
            </h2>
          </div>
        </div>
      </div>

      <div className="glass-effect-strong border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl rounded-2xl p-6 md:p-8 space-y-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 rounded-2xl" />
        <div className="relative">
          {movies.map((movie, index) => (
            <MovieItem key={index} movie={movie} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

// Dashboard Content Component
function DashboardContent() {
  const {
    dashboardStats,
    recentActivity,
    popularMovies,
    isLoading,
    error,
    refetchOverview,
  } = useDashboard();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        {/* Enhanced Animated Background Elements */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
        </div>

        <div className="container mx-auto p-6 space-y-8 relative z-10">
          <DashboardHeader />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="h-40 glass-effect-strong border border-primary/10 animate-pulse rounded-2xl"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-80 glass-effect-strong border border-primary/10 animate-pulse rounded-2xl" />
            <div className="h-80 glass-effect-strong border border-primary/10 animate-pulse rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        {/* Enhanced Animated Background Elements */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        </div>

        <div className="container mx-auto p-6 space-y-8 relative z-10">
          <DashboardHeader />
          <div className="glass-effect-strong border border-red-500/30 rounded-2xl p-8 text-center">
            <div className="space-y-4">
              <div className="p-4 bg-red-500/20 rounded-xl inline-block">
                <RefreshCw className="w-8 h-8 text-red-400" />
              </div>
              <p className="text-red-400 font-semibold text-lg">
                Failed to load dashboard data
              </p>
              <button
                onClick={() => refetchOverview()}
                className="mt-4 px-6 py-3 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all duration-300 hover:scale-105 font-medium"
              >
                <RefreshCw className="w-5 h-5 inline mr-2" />
                Retry Loading
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Enhanced Animated Background Elements - matching Schedule Management */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
        {/* Additional ambient particles */}
        <div className="absolute top-1/4 right-1/4 w-32 h-32 bg-emerald-500/3 rounded-full blur-2xl animate-pulse animation-delay-1000" />
        <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-blue-500/3 rounded-full blur-2xl animate-pulse animation-delay-3000" />
        {/* Floating geometric elements */}
        <div className="absolute top-10 right-1/3 w-6 h-6 bg-primary/10 rounded rotate-45 animate-float animation-delay-2000" />
        <div className="absolute bottom-1/3 left-10 w-4 h-4 bg-rose-500/10 rounded-full animate-float animation-delay-4000" />
        <div className="absolute top-2/3 right-20 w-8 h-8 bg-violet-500/10 rotate-12 animate-float animation-delay-1000" />
      </div>

      <div className="container mx-auto p-6 space-y-8 relative z-10">
        <DashboardHeader />
        <StatsGrid stats={dashboardStats} />
        <QuickActionsSection />

        {/* Recent Activity and Popular Movies Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <RecentActivitySection activities={recentActivity} />
          <PopularMoviesSection movies={popularMovies} />
        </div>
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
