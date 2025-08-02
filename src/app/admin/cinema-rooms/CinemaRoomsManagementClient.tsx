"use client";

import { useState, useEffect, useCallback } from "react";
import { SeatType, seatTypesApi } from "@/api/modules/cinema-rooms";
import Spinner from "@/components/ui/Spinner";
import RoomManagement from "./RoomManagement";

export default function CinemaRoomsManagementClient() {
  const [seatTypes, setSeatTypes] = useState<SeatType[]>([]);
  const [seatTypesLoading, setSeatTypesLoading] = useState(true);
  const [seatTypesError, setSeatTypesError] = useState<string | null>(null);
  const [roomStats, setRoomStats] = useState<{
    activeCount: number;
    deletedCount: number;
  } | null>(null);
  const handleStatsUpdate = useCallback(
    (stats: { activeCount: number; deletedCount: number }) => {
      setRoomStats(stats);
    },
    []
  );

  useEffect(() => {
    const loadSeatTypes = async () => {
      try {
        setSeatTypesLoading(true);
        const types = await seatTypesApi.getAll();
        setSeatTypes(types || []);
        setSeatTypesError(null);
      } catch (error) {
        console.error("Failed to fetch seat types:", error);
        setSeatTypesError("Failed to load seat types");
        setSeatTypes([]); // Fallback to empty array
      } finally {
        setSeatTypesLoading(false);
      }
    };

    loadSeatTypes();
  }, []);

  if (seatTypesLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-4">
            <Spinner />
            <p className="text-muted-foreground">Loading rooms management...</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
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
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 group-hover:scale-105 transition-transform duration-500">
                Rooms Management
              </h1>
              <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 group-hover:text-foreground/80 transition-colors duration-300">
                Manage cinema rooms and seat configurations with interactive
                layout designer
              </p>
            </div>

            {/* Stats Badges */}
            {roomStats ? (
              <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up animation-delay-600">
                <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-full backdrop-blur-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-400">
                    Active: {roomStats.activeCount}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-full backdrop-blur-sm">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-red-400">
                    Deleted: {roomStats.deletedCount}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up animation-delay-600">
                <div className="flex items-center gap-2 px-4 py-2 bg-muted/20 border border-muted/30 rounded-full backdrop-blur-sm">
                  <div className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-muted-foreground">
                    Loading...
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-gradient-to-br from-card via-card to-card/95 border border-border/50 rounded-lg backdrop-blur-sm mt-6">
        <div className="p-6">
          <RoomManagement
            seatTypes={seatTypes}
            seatTypesError={seatTypesError}
            onStatsUpdate={handleStatsUpdate}
          />
        </div>
      </div>
    </div>
  );
}
