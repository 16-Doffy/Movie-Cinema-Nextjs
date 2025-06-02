import { Card } from "@/components/ui/card";
import { 
  Ticket, 
  CheckCircle, 
  XCircle, 
  Clock, 
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
  BarChart3,
  Activity,
  Target,
  Zap
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface TicketStatsProps {
  stats: {
    total: number;
    valid: number;
    used: number;
    cancelled: number;
    expired: number;
    totalRevenue: number;
  };
}

export function TicketStats({ stats }: TicketStatsProps) {
  const statCards = [
    {
      title: "Total Tickets",
      value: stats.total,
      icon: Ticket,
      color: "text-blue-600",
      bgColor: "bg-gradient-to-br from-blue-50 to-blue-100",
      borderColor: "border-blue-200",
      iconBg: "bg-blue-500",
      change: "+12%",
      trend: "up"
    },
    {
      title: "Valid Tickets",
      value: stats.valid,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-gradient-to-br from-green-50 to-green-100",
      borderColor: "border-green-200",
      iconBg: "bg-green-500",
      change: "+8%",
      trend: "up"
    },
    {
      title: "Used Tickets",
      value: stats.used,
      icon: Users,
      color: "text-gray-600",
      bgColor: "bg-gradient-to-br from-gray-50 to-gray-100",
      borderColor: "border-gray-200",
      iconBg: "bg-gray-500",
      change: "+15%",
      trend: "up"
    },
    {
      title: "Cancelled",
      value: stats.cancelled,
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-gradient-to-br from-red-50 to-red-100",
      borderColor: "border-red-200",
      iconBg: "bg-red-500",
      change: "-3%",
      trend: "down"
    },
    {
      title: "Expired",
      value: stats.expired,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-gradient-to-br from-yellow-50 to-yellow-100",
      borderColor: "border-yellow-200",
      iconBg: "bg-yellow-500",
      change: "+2%",
      trend: "up"
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-gradient-to-br from-emerald-50 to-emerald-100",
      borderColor: "border-emerald-200",
      iconBg: "bg-emerald-500",
      change: "+18%",
      trend: "up"
    },
  ];

  const validPercentage = stats.total > 0 ? (stats.valid / stats.total) * 100 : 0;
  const usedPercentage = stats.total > 0 ? (stats.used / stats.total) * 100 : 0;
  const cancelledPercentage = stats.total > 0 ? (stats.cancelled / stats.total) * 100 : 0;
  const successRate = stats.total > 0 ? ((stats.valid + stats.used) / stats.total * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            Analytics Dashboard
          </h2>
          <p className="text-muted-foreground mt-1">Real-time ticket performance metrics</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Activity className="h-4 w-4 text-green-500" />
          <span>Live Data</span>
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className={`relative overflow-hidden border ${stat.borderColor} hover:shadow-xl transition-all duration-500 hover:-translate-y-1 group`}>
            <div className={`absolute inset-0 ${stat.bgColor} opacity-50`} />
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.iconBg} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendingUp className={`h-3 w-3 ${stat.trend === 'down' ? 'rotate-180' : ''}`} />
                  {stat.change}
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-foreground group-hover:scale-105 transition-transform duration-300">
                  {typeof stat.value === 'number' && stat.title !== 'Total Revenue' 
                    ? stat.value.toLocaleString() 
                    : stat.value
                  }
                </p>
              </div>
            </div>
            
            {/* Animated border */}
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/30 rounded-lg transition-all duration-300" />
          </Card>
        ))}
      </div>

      {/* Enhanced Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Usage Analytics */}
        <Card className="p-8 bg-gradient-to-br from-card via-card to-card/95 border border-border/50 hover:shadow-xl transition-all duration-500">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">Usage Analytics</h3>
                  <p className="text-sm text-muted-foreground">Ticket utilization rates</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">{successRate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Success Rate</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-foreground">Valid Tickets</span>
                  <span className="text-sm font-bold text-green-600">{validPercentage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full transition-all duration-1000 ease-out shadow-sm"
                    style={{ width: `${validPercentage}%` }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-foreground">Used Tickets</span>
                  <span className="text-sm font-bold text-blue-600">{usedPercentage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-400 to-blue-600 h-3 rounded-full transition-all duration-1000 ease-out shadow-sm"
                    style={{ width: `${usedPercentage}%` }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-foreground">Cancelled</span>
                  <span className="text-sm font-bold text-red-600">{cancelledPercentage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-red-400 to-red-600 h-3 rounded-full transition-all duration-1000 ease-out shadow-sm"
                    style={{ width: `${cancelledPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Revenue Analytics */}
        <Card className="p-8 bg-gradient-to-br from-card via-card to-card/95 border border-border/50 hover:shadow-xl transition-all duration-500">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">Revenue Breakdown</h3>
                  <p className="text-sm text-muted-foreground">Financial performance</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.totalRevenue)}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <div>
                  <span className="text-sm font-medium text-emerald-800">Active Revenue</span>
                  <p className="text-xs text-emerald-600">From valid & used tickets</p>
                </div>
                <span className="text-lg font-bold text-emerald-700">
                  {formatCurrency(stats.totalRevenue)}
                </span>
              </div>
              
              <div className="flex justify-between items-center p-4 rounded-lg bg-blue-50 border border-blue-200">
                <div>
                  <span className="text-sm font-medium text-blue-800">Avg. Ticket Price</span>
                  <p className="text-xs text-blue-600">Per successful booking</p>
                </div>
                <span className="text-lg font-bold text-blue-700">
                  {stats.total > 0 
                    ? formatCurrency(stats.totalRevenue / (stats.total - stats.cancelled))
                    : formatCurrency(0)
                  }
                </span>
              </div>
              
              <div className="flex justify-between items-center p-4 rounded-lg bg-red-50 border border-red-200">
                <div>
                  <span className="text-sm font-medium text-red-800">Lost Revenue</span>
                  <p className="text-xs text-red-600">From cancellations</p>
                </div>
                <span className="text-lg font-bold text-red-700">
                  {formatCurrency((stats.cancelled * (stats.totalRevenue / (stats.total - stats.cancelled))) || 0)}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Performance Insights */}
        <Card className="p-8 bg-gradient-to-br from-card via-card to-card/95 border border-border/50 hover:shadow-xl transition-all duration-500">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg">
                  <Target className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-foreground">Performance Insights</h3>
                  <p className="text-sm text-muted-foreground">Key metrics overview</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-purple-600">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Tickets</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-green-50 to-green-100 border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-green-500">
                    <Zap className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-green-800">Success Rate</span>
                    <p className="text-xs text-green-600">Valid + Used tickets</p>
                  </div>
                </div>
                <span className="text-xl font-bold text-green-700">
                  {successRate.toFixed(1)}%
                </span>
              </div>
              
              <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-red-50 to-red-100 border border-red-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-red-500">
                    <XCircle className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-red-800">Cancellation Rate</span>
                    <p className="text-xs text-red-600">Cancelled bookings</p>
                  </div>
                </div>
                <span className="text-xl font-bold text-red-700">
                  {cancelledPercentage.toFixed(1)}%
                </span>
              </div>
              
              <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-blue-500">
                    <Users className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-800">Utilization Rate</span>
                    <p className="text-xs text-blue-600">Tickets actually used</p>
                  </div>
                </div>
                <span className="text-xl font-bold text-blue-700">
                  {usedPercentage.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Stats Bar */}
      <Card className="p-6 bg-gradient-to-r from-primary/5 via-secondary/5 to-primary/5 border border-primary/20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 rounded-full bg-primary/20">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-sm text-muted-foreground">Total Bookings</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 rounded-full bg-green-500/20">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats.valid + stats.used}</p>
            <p className="text-sm text-muted-foreground">Successful</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 rounded-full bg-emerald-500/20">
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalRevenue)}</p>
            <p className="text-sm text-muted-foreground">Revenue</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <div className="p-2 rounded-full bg-blue-500/20">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{successRate.toFixed(0)}%</p>
            <p className="text-sm text-muted-foreground">Success Rate</p>
          </div>
        </div>
      </Card>
    </div>
  );
} 