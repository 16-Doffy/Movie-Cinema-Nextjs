import {
  LayoutDashboard,
  Ticket,
  Users,
  BarChart3,
  Film,
  DollarSign,
  Clock,
  Building,
  Tag,
  Calendar,
  ShoppingCart,
  Package,
  UserCog,
} from "lucide-react";

// Admin Navigation Items
export const ADMIN_NAV_ITEMS = [
  {
    title: "Employee Booking",
    href: "/admin/employee-booking",
    icon: Users,
    description: "Book tickets",
    requiredRole: "employee" as const,
  },
  {
    title: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    description: "Overview & metrics",
    requiredRole: "admin" as const,
  },
  {
    title: "Ticket Management",
    href: "/admin/ticketmanagement",
    icon: Ticket,
    description: "Manage bookings",
    requiredRole: "employee" as const,
  },
  {
    title: "Order Management",
    href: "/admin/orders",
    icon: ShoppingCart,
    description: "Manage orders",
    requiredRole: "employee" as const,
  },
  {
    title: "Movie Management",
    href: "/admin/movies",
    icon: Film,
    description: "Manage movies",
    requiredRole: "employee" as const,
  },
  {
    title: "Schedule Management",
    href: "/admin/schedules",
    icon: Calendar,
    description: "Manage schedules",
    requiredRole: "employee" as const,
  },
  {
    title: "Cinema Rooms",
    href: "/admin/cinema-rooms",
    icon: Building,
    description: "Manage cinema rooms",
    requiredRole: "employee" as const,
  },
  {
    title: "Product Management",
    href: "/admin/products",
    icon: Package,
    description: "Manage food & beverages",
    requiredRole: "employee" as const,
  },
  {
    title: "Promotions",
    href: "/admin/promotions",
    icon: Tag,
    description: "Manage promotions",
    requiredRole: "employee" as const,
  },
  {
    title: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
    description: "Reports & insights",
    requiredRole: "admin" as const,
  },
  {
    title: "User Management",
    href: "/admin/user-management",
    icon: UserCog,
    description: "Manage users & roles",
    requiredRole: "admin" as const,
  },
] as const;

// Dashboard Statistics
export const DASHBOARD_STATS = [
  {
    title: "Total Tickets Sold",
    value: "2,547",
    change: "+12%",
    changeType: "positive" as const,
    icon: Ticket,
    color: "from-blue-500 to-blue-600",
    bgColor: "from-blue-50 to-blue-100",
    description: "This month",
  },
  {
    title: "Active Users",
    value: "1,423",
    change: "+8%",
    changeType: "positive" as const,
    icon: Users,
    color: "from-green-500 to-green-600",
    bgColor: "from-green-50 to-green-100",
    description: "Online now",
  },
  {
    title: "Movies Available",
    value: "24",
    change: "+3",
    changeType: "positive" as const,
    icon: Film,
    color: "from-purple-500 to-purple-600",
    bgColor: "from-purple-50 to-purple-100",
    description: "Currently showing",
  },
  {
    title: "Revenue This Month",
    value: "$45,231",
    change: "+15%",
    changeType: "positive" as const,
    icon: DollarSign,
    color: "from-emerald-500 to-emerald-600",
    bgColor: "from-emerald-50 to-emerald-100",
    description: "vs last month",
  },
] as const;

// Quick Actions
export const ADMIN_QUICK_ACTIONS = [
  {
    title: "Manage Tickets",
    description:
      "View, filter, and manage all ticket bookings with advanced analytics",
    href: "/admin/ticketmanagement",
    icon: Ticket,
    color: "from-blue-500 to-blue-600",
    bgColor: "from-blue-50 to-blue-100",
    badge: "Active",
  },
  {
    title: "Movie Management",
    description: "Add, edit, and manage movie listings with scheduling tools",
    href: "/admin/movies",
    icon: Film,
    color: "from-purple-500 to-purple-600",
    bgColor: "from-purple-50 to-purple-100",
    badge: "Updated",
  },
  {
    title: "Analytics Dashboard",
    description: "View detailed reports, insights, and performance metrics",
    href: "/admin/analytics",
    icon: BarChart3,
    color: "from-orange-500 to-orange-600",
    bgColor: "from-orange-50 to-orange-100",
    badge: "Pro",
  },
] as const;

// Recent Activity Sample Data
export const RECENT_ACTIVITY = [
  {
    action: "New ticket booking",
    user: "John Doe",
    movie: "Dune: Part Two",
    time: "2 minutes ago",
    type: "booking",
    icon: Ticket,
    color: "text-blue-500",
  },
  {
    action: "User registered",
    user: "Jane Smith",
    movie: null,
    time: "5 minutes ago",
    type: "user",
    icon: Users,
    color: "text-green-500",
  },
  {
    action: "Ticket cancelled",
    user: "Mike Johnson",
    movie: "The Batman",
    time: "10 minutes ago",
    type: "cancellation",
    icon: Clock,
    color: "text-red-500",
  },
  {
    action: "New movie added",
    user: "Admin",
    movie: "Spider-Man: No Way Home",
    time: "1 hour ago",
    type: "movie",
    icon: Film,
    color: "text-purple-500",
  },
  {
    action: "Payment processed",
    user: "Sarah Wilson",
    movie: "Avatar: The Way of Water",
    time: "2 hours ago",
    type: "payment",
    icon: DollarSign,
    color: "text-emerald-500",
  },
] as const;

// Popular Movies Sample Data
export const POPULAR_MOVIES = [
  { title: "Dune: Part Two", bookings: 234, rating: 4.8 },
  { title: "The Batman", bookings: 189, rating: 4.6 },
  { title: "Spider-Man: No Way Home", bookings: 156, rating: 4.9 },
  { title: "Avatar: The Way of Water", bookings: 143, rating: 4.7 },
] as const;

// Type definitions for the constants
export type AdminNavItem = (typeof ADMIN_NAV_ITEMS)[number];
export type DashboardStat = (typeof DASHBOARD_STATS)[number];
export type QuickAction = (typeof ADMIN_QUICK_ACTIONS)[number];
export type RecentActivityItem = (typeof RECENT_ACTIVITY)[number];
export type PopularMovie = (typeof POPULAR_MOVIES)[number];
