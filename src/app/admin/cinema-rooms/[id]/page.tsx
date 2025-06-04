"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

// Khởi tạo trạng thái ghế: { seatCode: "normal" | "vip" | "selected" }
function getInitialSeatStatus() {
  const status: Record<string, "normal" | "vip" | "selected"> = {};
  seatRows.flat().forEach((seat) => {
    if (["10A", "10B", "10C", "10D", "10E", "10F"].includes(seat)) {
      status[seat] = "vip";
    } else if (["1A", "1B", "1C", "1D", "1E", "1F"].includes(seat)) {
      status[seat] = "selected";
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

  // Khi click vào ghế: nếu đang là selected => chuyển về normal, nếu là normal => selected, nếu là vip => selected
  const handleSeatClick = (seat: string) => {
    setSeatStatus((prev) => {
      const current = prev[seat];
      if (current === "selected") {
        // Nếu đang selected thì chuyển về normal
        return { ...prev, [seat]: "normal" };
      } else if (current === "normal") {
        // Nếu đang normal thì chuyển sang selected
        return { ...prev, [seat]: "selected" };
      } else if (current === "vip") {
        // Nếu đang vip thì chuyển sang selected
        return { ...prev, [seat]: "selected" };
      }
      return prev;
    });
  };

  // Đổi trạng thái ghế (Normal <-> VIP)
  const handleChangeStatus = (seat: string) => {
    setSeatStatus((prev) => {
      const current = prev[seat];
      if (current === "normal") return { ...prev, [seat]: "vip" };
      if (current === "vip") return { ...prev, [seat]: "normal" };
      return prev;
    });
  };

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-center text-lg">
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
                    let bg = "bg-gray-100 text-gray-700";
                    if (status === "vip") bg = "bg-blue-400 text-white";
                    if (status === "selected") bg = "bg-green-400 text-white";
                    return (
                      <div key={seat} className="relative group">
                        <button
                          type="button"
                          className={`w-10 h-10 rounded font-semibold border border-gray-300 hover:scale-105 transition-all ${bg}`}
                          onClick={() => handleSeatClick(seat)}
                          title="Select seat"
                        >
                          {seat}
                        </button>
                        {/* Nút đổi trạng thái Normal/VIP */}
                        <button
                          type="button"
                          className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleChangeStatus(seat)}
                          tabIndex={-1}
                        >
                          {status === "vip" ? "Set Normal" : "Set VIP"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="w-full flex flex-col items-center mb-4">
              <div className="w-1/2 border-t-2 border-gray-400 mb-2"></div>
              <span className="text-sm text-muted-foreground">Screen</span>
            </div>
            <div className="flex gap-6 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded bg-gray-100 border border-gray-300 inline-block"></span>
                <span className="text-sm">Seat Normal</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded bg-blue-400 border border-gray-300 inline-block"></span>
                <span className="text-sm">Seat VIP</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded bg-green-400 border border-gray-300 inline-block"></span>
                <span className="text-sm">Selected</span>
              </div>
            </div>
            <div className="flex gap-4">
              <Button>Save</Button>
              <Button variant="outline" asChild>
                <Link href="/cinema-rooms">Back</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}