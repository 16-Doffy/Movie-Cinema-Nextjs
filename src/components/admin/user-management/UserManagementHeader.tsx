"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserFilters } from "@/api/types";
import { useExportUsers } from "@/hooks/features/use-user-management";

interface UserManagementHeaderProps {
  totalUsers: number;
  filters: UserFilters;
  isExporting: boolean;
  onExportChange: (isExporting: boolean) => void;
}

export default function UserManagementHeader({
  totalUsers,
  filters,
  isExporting,
  onExportChange,
}: UserManagementHeaderProps) {
  // Mutations
  const exportMutation = useExportUsers();

  const handleExport = async () => {
    onExportChange(true);
    try {
      await exportMutation.mutateAsync(filters);
    } finally {
      onExportChange(false);
    }
  };

  return (
    <>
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
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 group-hover:scale-105 transition-transform duration-500">
                  User Management
                </h1>
              </div>
              <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 group-hover:text-foreground/80 transition-colors duration-300">
                Manage accounts, assign roles and track user activities with
                precision and cinematic elegance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative mt-6">
            {/* Export action */}
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isExporting || exportMutation.isPending}
              className="bg-background/50 border-primary/30 text-foreground hover:bg-primary/10 hover:border-primary/50 backdrop-blur-sm px-6 py-3 rounded-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4 mr-2" />
              {isExporting || exportMutation.isPending
                ? "Exporting..."
                : "Export Excel"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
