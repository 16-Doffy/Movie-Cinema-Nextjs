"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Package, PackageCheck, Trash2 } from "lucide-react";

interface ProductStatsCardsProps {
  statistics: {
    totalActive: number;
    totalDeleted: number;
    total: number;
  };
}

export function ProductStatsCards({ statistics }: ProductStatsCardsProps) {
  const statsCards = [
    {
      title: "Total Products",
      value: statistics.total,
      icon: Package,
      color: "text-amber-400",
      bgColor:
        "bg-gradient-to-br from-slate-800/80 to-slate-700/80 border border-slate-600",
      iconBg: "bg-gradient-to-br from-amber-600 to-amber-700",
    },
    {
      title: "Active Products",
      value: statistics.totalActive,
      icon: PackageCheck,
      color: "text-emerald-400",
      bgColor:
        "bg-gradient-to-br from-slate-800/80 to-slate-700/80 border border-slate-600",
      iconBg: "bg-gradient-to-br from-emerald-600 to-emerald-700",
    },
    {
      title: "Deleted Products",
      value: statistics.totalDeleted,
      icon: Trash2,
      color: "text-rose-400",
      bgColor:
        "bg-gradient-to-br from-slate-800/80 to-slate-700/80 border border-slate-600",
      iconBg: "bg-gradient-to-br from-rose-600 to-rose-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {statsCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card
            key={stat.title}
            className={`glass-effect-strong shadow-2xl p-6 ${stat.bgColor} shadow-primary/5 backdrop-blur-xl overflow-hidden animate-fade-in animation-delay-200 transition-all duration-300`}
          >
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-400">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-slate-100">
                  {stat.value.toLocaleString()}
                </p>
              </div>
              <div className={`p-4 rounded-xl ${stat.iconBg} shadow-lg`}>
                <Icon className="h-7 w-7 text-white" />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
