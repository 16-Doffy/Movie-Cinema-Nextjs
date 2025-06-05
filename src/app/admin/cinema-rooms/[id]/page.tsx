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
    <div className="container mx-auto py-8">
                <Card className="glass-effect-ultra border-primary/30 shadow-2xl hover-lift">
            <CardHeader className="relative overflow-hidden">
              <div className="absolute inset-0 opacity-20"></div>
              <CardTitle className="text-center text-3xl font-bold text-gradient relative z-10 flex items-center justify-center gap-2">
            <Armchair className="w-5 h-5" />
            Seat detail: Cinema room {roomId}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center">
            <div className="mb-6">
              {seatRows.map((row, rowIdx) => (
                <div key={rowIdx} className="flex justify-center mb-2 gap-2">
                  {row.map((seat) => {
                    const status = seatStatus[seat];
                    let bg = "bg-gray-100 text-gray-700 hover:bg-gray-200";
                    if (status === "vip") bg = "bg-yellow-400 text-white hover:bg-yellowyellow-500";
                    
                    return (
                      <div key={seat} className="relative group">
                        <button
                          type="button"
                          className={`w-12 h-12 rounded-lg font-semibold border border-gray-300 hover:scale-105 transition-all flex items-center justify-center ${bg}`}
                          onClick={() => handleSeatClick(seat)}
                          title={`Select seat ${seat}`}
                        >
                          <Armchair className="w-4 h-4" />
                        </button>
                        <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 text-xs text-gray-600 font-medium">
                          {seat}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            
            <div className="w-full flex flex-col items-center mb-6 mt-8">
              <div className="w-1/2 border-t-4 border-gray-400 mb-3 rounded"></div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Monitor className="w-4 h-4" />
                <span>Screen</span>
              </div>
            </div>
            
            <div className="flex gap-6 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-100 border border-gray-300 flex items-center justify-center">
                  <Armchair className="w-4 h-4 text-gray-700" />
                </div>
                <span className="text-sm">Seat Normal</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-yellow-400 border border-gray-300 flex items-center justify-center">
                  <Armchair className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm">Seat VIP</span>
              </div>
            </div>
            
            <div className="flex gap-4">
              <Button className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                Save
              </Button>
              <Button variant="outline" asChild>
                <Link href="/admin/cinema-rooms" className="flex items-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}