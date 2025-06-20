import { Building, Armchair, Hash } from "lucide-react";
import { StatsCardProps } from "./types";
import { Room } from "./types";

interface StatsCardsProps {
  rooms: Room[];
}

export function StatsCards({ rooms }: StatsCardsProps) {
  const totalSeats = rooms.reduce((sum, room) => sum + room.seats, 0);
  const utilizationRate = Math.round((rooms.length / 10) * 100);

  const stats = [
    {
      icon: <Building className="w-5 h-5 text-primary" />,
      title: "Active Rooms",
      value: rooms.length,
    },
    {
      icon: <Armchair className="w-5 h-5 text-primary" />,
      title: "Available Seats",
      value: totalSeats,
    },
    {
      icon: <Hash className="w-5 h-5 text-primary" />,
      title: "Room Utilization",
      value: `${utilizationRate}%`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 animate-fade-in animation-delay-700">
      {stats.map((stat, index) => (
        <StatCard
          key={stat.title}
          icon={stat.icon}
          title={stat.title}
          value={stat.value}
          className={`animate-slide-in-up animation-delay-${(index + 1) * 200}`}
        />
      ))}
    </div>
  );
}

interface StatCardProps extends StatsCardProps {
  className?: string;
}

function StatCard({ icon, title, value, className = "" }: StatCardProps) {
  return (
    <div className={`glass-effect p-4 rounded-lg border border-primary/20 hover-lift transition-all duration-300 ${className}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center transform transition-transform group-hover:scale-110">
          {icon}
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-xl font-bold text-primary">{value}</p>
        </div>
      </div>
    </div>
  );
}