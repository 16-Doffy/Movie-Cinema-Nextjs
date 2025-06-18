"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Armchair, Monitor, Save, ArrowLeft, Clock, Calendar, Timer } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useMemo } from "react";

// Generate seats from A-F and 1-10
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

// Generate initial seat status
const getInitialSeatStatus = () => {
  const status: Record<string, "normal" | "vip" | "selected"> = {};
  const seats = generateSeats();
  seats.forEach(seat => {
    // Make F row VIP by default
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

  // Organize seats into rows for display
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
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-gradient">
                {movieInfo.name}
              </h3>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {movieInfo.duration}
                </span>
                <span className="flex items-center gap-2">
                  <Timer className="w-4 h-4" />
                  {movieInfo.showtime}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {movieInfo.date}
                </span>
              </div>
              <div className="flex items-center gap-6">
                <p className="text-sm flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  Available: {movieInfo.availableSeats}
                </p>
                <p className="text-sm flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-primary"></span>
                  Total: {movieInfo.totalSeats}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
                  <p className="text-sm font-medium mb-1">Normal Seat</p>
                  <p className="text-lg font-bold text-gradient">
                    {movieInfo.price.normal.toLocaleString()}đ
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-yellow-400/5 border border-yellow-400/10">
                  <p className="text-sm font-medium mb-1">VIP Seat</p>
                  <p className="text-lg font-bold text-gradient">
                    {movieInfo.price.vip.toLocaleString()}đ
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-primary/10 animate-pulse-slow">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-sm font-medium">Room Occupancy</p>
                  <p className="text-lg font-bold">
                    {Math.round(((movieInfo.totalSeats - movieInfo.availableSeats) / movieInfo.totalSeats) * 100)}%
                  </p>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-500"
                    style={{ 
                      width: `${Math.round(((movieInfo.totalSeats - movieInfo.availableSeats) / movieInfo.totalSeats) * 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <CardContent className="p-8">
          <div className="flex flex-col items-center">
            <div className="mb-8 w-full max-w-4xl">
              {seatRows.map((row, rowIdx) => (
                <div 
                  key={rowIdx} 
                  className="flex justify-center items-center mb-8 gap-3 animate-fade-in-up"
                  style={{ animationDelay: `${rowIdx * 0.1}s` }}
                >
                  <span className="w-8 text-center text-sm font-medium text-muted-foreground">
                    {String.fromCharCode(65 + rowIdx)}
                  </span>
                  {row.map((seat) => {
                    const isVip = seatStatus[seat] === "vip";
                    return (
                      <div key={seat} className="relative group">
                        <button
                          type="button"
                          className={`
                            w-10 h-10 rounded-lg font-semibold border transition-all
                            flex items-center justify-center hover:scale-110
                            ${isVip ? 
                              'bg-yellow-400 text-white border-yellow-500 hover:bg-yellow-500' : 
                              'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                            }
                          `}
                          onClick={() => handleSeatClick(seat)}
                          title={`${isVip ? 'VIP' : 'Normal'} seat ${seat}`}
                        >
                          <Armchair className={`w-4 h-4 ${isVip ? 'drop-shadow' : ''}`} />
                        </button>
                        <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs font-medium text-muted-foreground">
                          {seat}
                        </span>
                      </div>
                    );
                  })}
                  <span className="w-8 text-center text-sm font-medium text-muted-foreground">
                    {String.fromCharCode(65 + rowIdx)}
                  </span>
                </div>
              ))}
              
              <div className="flex justify-center gap-3 mt-12">
                <span className="w-8" />
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} className="w-10 text-center text-sm font-medium text-muted-foreground">
                    {i + 1}
                  </span>
                ))}
                <span className="w-8" />
              </div>
            </div>

            <div className="w-full flex flex-col items-center mb-12 mt-4">
              <div className="w-2/3 h-2 bg-gradient-to-r from-transparent via-primary/30 to-transparent rounded-full mb-4"></div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Monitor className="w-4 h-4" />
                <span>Screen</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-6 mb-8">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-100/5">
                <div className="w-8 h-8 rounded-lg bg-gray-100 border border-gray-300 flex items-center justify-center">
                  <Armchair className="w-4 h-4 text-gray-700" />
                </div>
                <div>
                  <p className="text-sm">Normal Seat</p>
                  <p className="text-xs text-muted-foreground">
                    {movieInfo.price.normal.toLocaleString()}đ
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-400/5">
                <div className="w-8 h-8 rounded-lg bg-yellow-400 border border-yellow-500 flex items-center justify-center">
                  <Armchair className="w-4 h-4 text-white drop-shadow" />
                </div>
                <div>
                  <p className="text-sm">VIP Seat</p>
                  <p className="text-xs text-muted-foreground">
                    {movieInfo.price.vip.toLocaleString()}đ
                  </p>
                </div>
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