"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Armchair, Save, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useMemo } from "react";

import { MovieInfo } from "@/components/seats-management/movie-info";
import { PriceInfo } from "@/components/seats-management/price-info";
import { SeatGrid } from "@/components/seats-management/seat-grid";
import { ScreenDisplay } from "@/components/seats-management/screen-display";
import { SeatLegend } from "@/components/seats-management/seat-legend";

// Utility functions
const generateSeats = () => {
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const seats: string[] = [];
  
  for (const row of rows) {
    for (let i = 1; i <= 10; i++) {
      seats.push(`${row}${i}`);
    }
  }
  return seats;
};

const getInitialSeatStatus = () => {
  const status: Record<string, "normal" | "vip" | "selected"> = {};
  const seats = generateSeats();
  seats.forEach(seat => {
    status[seat] = seat.startsWith('F') ? "vip" : "normal";
  });
  return status;
};

export default function CinemaRoomDetailPage() {
  const params = useParams();
  const roomId = params?.id || "1";

  const [movieInfo] = useState({
    name: "Avengers: Endgame",
    duration: "3h 2min",
    showtime: "19:30",
    date: new Date().toLocaleDateString(),
    price: {
      normal: 120000,
      vip: 150000
    },
    totalSeats: 60,
    availableSeats: 50
  });

  const [seatStatus, setSeatStatus] = useState(getInitialSeatStatus);
  const seatRows = useMemo(() => {
    const rows: string[][] = [];
    const allSeats = generateSeats();
    
    for (let i = 0; i < 6; i++) {
      rows.push(allSeats.slice(i * 10, (i + 1) * 10));
    }
    
    return rows;
  }, []);

  const handleSeatClick = (seat: string) => {
    setSeatStatus(prev => ({
      ...prev,
      [seat]: prev[seat] === "normal" ? "vip" : "normal"
    }));
  };

  return (
    <div className="container mx-auto py-8 px-4 min-h-screen bg-cinema-pattern animate-fade-in">
      <Card className="glass-effect-ultra border-primary/30 shadow-2xl hover-lift max-w-6xl mx-auto">
        <CardHeader className="relative overflow-hidden py-8">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10"></div>
          <CardTitle className="text-center text-4xl font-bold text-gradient relative z-10 flex items-center justify-center gap-3">
            <Armchair className="w-7 h-7" />
            Cinema Room {roomId}
          </CardTitle>
          <p className="text-center text-muted-foreground mt-2 relative z-10">
            Manage your cinema room and seat arrangements
          </p>
        </CardHeader>

        <div className="px-8 py-6 bg-muted/30 border-y border-primary/20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MovieInfo movieInfo={movieInfo} />
            <PriceInfo 
              price={movieInfo.price}
              totalSeats={movieInfo.totalSeats}
              availableSeats={movieInfo.availableSeats}
            />
          </div>
        </div>

        <CardContent className="p-8">
          <div className="flex flex-col items-center">
            <ScreenDisplay />
            <SeatGrid 
              seatRows={seatRows}
              seatStatus={seatStatus}
              onSeatClick={handleSeatClick}
            />

            <SeatLegend prices={movieInfo.price} />

            <div className="flex gap-4">
              <Button className="flex items-center gap-2 hover:scale-105 transition-transform">
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
              <Button variant="outline" asChild>
                <Link 
                  href="/admin/cinema-rooms" 
                  className="flex items-center gap-2 hover:scale-105 transition-transform"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Rooms
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}