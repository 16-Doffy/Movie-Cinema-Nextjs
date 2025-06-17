"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Armchair, Monitor, Save, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

// Giả lập dữ liệu ghế
const seatRows = [
  ["1A", "1B", "1C", "1D", "1E", "1F"],
  ["2A", "2B", "2C", "2D", "2E", "2F"],
  ["3A", "3B", "3C", "3D", "3E", "3F"],
  ["4A", "4B", "4C", "4D", "4E", "4F"],
  ["5A", "5B", "5C", "5D", "5E", "5F"],
  ["6A", "6B", "6C", "6D", "6E", "6F"],
  ["7A", "7B", "7C", "7D", "7E", "7F"],
  ["8A", "8B", "8C", "8D", "8E", "8F"],
  ["9A", "9B", "9C", "9D", "9E", "9F"],
  ["10A", "10B", "10C", "10D", "10E", "10F"],
];

function getInitialSeatStatus() {
  const status: Record<string, "normal" | "vip" | "selected"> = {};
  seatRows.flat().forEach((seat) => {
    if (["10A", "10B", "10C", "10D", "10E", "10F"].includes(seat)) {
      status[seat] = "vip";
    } else {
      status[seat] = "normal";
    }
  });
  return status;
}

export default function CinemaRoomDetailPage() {
  const params = useParams();
  const roomId = params?.id || "1";

  const [movieInfo] = useState({
    name: "Avengers: Endgame",
    totalSeats: seatRows.flat().length,
    availableSeats: seatRows.flat().length - 10, // Giả sử 10 ghế đã được đặt
  });

  const [seatStatus, setSeatStatus] = useState<Record<string, "normal" | "vip" | "selected">>(
    getInitialSeatStatus()
  );
  
  const handleSeatClick = (seat: string) => {
    setSeatStatus((prev) => {
      const current = prev[seat];
      if (current === "normal") return { ...prev, [seat]: "vip" };
      if (current === "vip") return { ...prev, [seat]: "normal" };
      return prev;
    });
  };
  

  return (
  <div className="container mx-auto py-8 px-4 min-h-screen bg-cinema-pattern animate-fade-in">
    <Card className="glass-effect-ultra border-primary/30 shadow-2xl hover-lift max-w-5xl mx-auto">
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gradient">
              {movieInfo.name}
            </h3>
            <div className="flex items-center gap-4">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                Available: {movieInfo.availableSeats}
              </p>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-primary"></span>
                Total: {movieInfo.totalSeats}
              </p>
            </div>
          </div>
          <div className="px-6 py-3 bg-primary/10 rounded-lg animate-pulse-slow">
            <p className="text-sm font-medium">
              Occupancy: {Math.round(((movieInfo.totalSeats - movieInfo.availableSeats) / movieInfo.totalSeats) * 100)}%
            </p>
          </div>
        </div>
      </div>

      <CardContent className="p-8">
        <div className="flex flex-col items-center">
          <div className="mb-8 w-full max-w-3xl">
            {seatRows.map((row, rowIdx) => (
              <div 
                key={rowIdx} 
                className="flex justify-center mb-4 gap-3 animate-fade-in-up"
                style={{ animationDelay: `${rowIdx * 0.1}s` }}
              >
                {row.map((seat) => {
                  const status = seatStatus[seat];
                  const isVip = status === "vip";
                  
                  return (
                    <div key={seat} className="relative group">
                      <button
                        type="button"
                        className={`
                          w-12 h-12 rounded-lg font-semibold border transition-all
                          flex items-center justify-center hover:scale-110
                          ${isVip ? 
                            'bg-yellow-400 text-white border-yellow-500 hover:bg-yellow-500' : 
                            'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                          }
                        `}
                        onClick={() => handleSeatClick(seat)}
                        title={`${isVip ? 'VIP' : 'Normal'} seat ${seat}`}
                      >
                        <Armchair className={`w-5 h-5 ${isVip ? 'drop-shadow' : ''}`} />
                      </button>
                      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs font-medium opacity-70">
                        {seat}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="w-full flex flex-col items-center mb-8 mt-10">
            <div className="w-2/3 h-2 bg-gradient-to-r from-transparent via-primary/30 to-transparent rounded-full mb-4"></div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Monitor className="w-4 h-4" />
              <span>Screen</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gray-100 border border-gray-300 flex items-center justify-center">
                <Armchair className="w-4 h-4 text-gray-700" />
              </div>
              <span className="text-sm">Normal Seat</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-yellow-400 border border-yellow-500 flex items-center justify-center">
                <Armchair className="w-4 h-4 text-white drop-shadow" />
              </div>
              <span className="text-sm">VIP Seat</span>
            </div>
          </div>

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