"use client";

import { useState, useEffect } from "react";
import { SeatType, seatTypesApi } from "@/api/modules/cinema-rooms";
import Spinner from "@/components/ui/Spinner";
import RoomManagement from "./RoomManagement";

export default function CinemaRoomsManagementClient() {
  const [seatTypes, setSeatTypes] = useState<SeatType[]>([]);
  const [seatTypesLoading, setSeatTypesLoading] = useState(true);
  const [seatTypesError, setSeatTypesError] = useState<string | null>(null);

  // Fetch seat types once when component mounts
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
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-card via-card to-card/95 border border-border/50 shadow-2xl backdrop-blur-sm mb-8">
        <div className="absolute inset-0 bg-cinema-pattern opacity-[0.03] animate-bubble-shift" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="relative p-8 md:p-12">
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
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-gradient-to-br from-card via-card to-card/95 border border-border/50 rounded-lg backdrop-blur-sm">
        <div className="p-6">
          <RoomManagement
            seatTypes={seatTypes}
            seatTypesError={seatTypesError}
          />
        </div>
      </div>
    </div>
  );
}
