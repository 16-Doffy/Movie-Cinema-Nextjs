import { Card } from "@/components/ui/card";
import { 
  Ticket, 
  CheckCircle, 
  Users,
  BarChart3,
  Activity,
  TrendingUp
} from "lucide-react";

interface TicketStatsProps {
  stats: {
    total: number;
    totalValid: number;
    totalUsed: number;
    totalRevenue?: number;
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
      value: stats.totalValid,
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
      value: stats.totalUsed,
      icon: Users,
      color: "text-gray-600",
      bgColor: "bg-gradient-to-br from-gray-50 to-gray-100",
      borderColor: "border-gray-200",
      iconBg: "bg-gray-500",
      change: "+15%",
      trend: "up"
    }
  ];

  const validPercentage = stats.total > 0 ? (stats.totalValid / stats.total) * 100 : 0;
  const usedPercentage = stats.total > 0 ? (stats.totalUsed / stats.total) * 100 : 0;
  const successRate = stats.total > 0 ? ((stats.totalValid + stats.totalUsed) / stats.total * 100) : 0;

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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                  {typeof stat.value === 'number' 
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
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
} 