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
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Active Products",
      value: statistics.totalActive,
      icon: PackageCheck,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Deleted Products",
      value: statistics.totalDeleted,
      icon: Trash2,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {statsCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
} 