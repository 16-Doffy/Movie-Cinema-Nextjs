"use client";

import { Badge } from "@/components/ui/badge";
import { Building2, Armchair } from "lucide-react";

import RoomManagement from "./RoomManagement";

export default function CinemaRoomsManagementClient() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-card via-card to-card/95 border border-border/50 shadow-2xl backdrop-blur-sm mb-8">
        <div className="absolute inset-0 bg-cinema-pattern opacity-[0.03] animate-bubble-shift" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="relative p-8 md:p-12">
          <div className="flex items-center justify-between">
            <div className="space-y-4">
              <h1
                className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight leading-tight pb-2"
                style={{
                  color: "rgb(248 250 252)",
                  textShadow: "0 0 30px rgba(239, 68, 68, 0.3)",
                }}
              >
                Cinema Rooms Management
              </h1>
              <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed">
                Manage cinema rooms and seat configurations with interactive layout designer
              </p>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <div className="text-center">
                <Building2
                  className="h-8 w-8 mx-auto mb-2"
                  style={{ color: "rgb(239 68 68)" }}
                />
                <Badge variant="secondary" className="text-xs">
                  Rooms & Seats
                </Badge>
              </div>
              <div className="text-center">
                <Armchair
                  className="h-8 w-8 mx-auto mb-2"
                  style={{ color: "rgb(59 130 246)" }}
                />
                <Badge variant="secondary" className="text-xs">
                  Layout Designer
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-gradient-to-br from-card via-card to-card/95 border border-border/50 rounded-lg backdrop-blur-sm">
        <div className="p-6">
          <RoomManagement />
        </div>
      </div>
    </div>
  );
}
