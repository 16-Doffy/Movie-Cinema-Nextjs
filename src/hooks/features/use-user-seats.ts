import { useState, useEffect } from "react";

export interface UserSeat {
  id: string;
  row: string;
  column: string;
  status: "available" | "reserved" | "occupied";
  seat_type?: {
    seat_type_name: string;
    seat_type_price: string;
  };
}

export function useUserSeats(roomId: number | null) {
  const [seats, setSeats] = useState<UserSeat[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSeats = async (roomId: number) => {
    try {
      setLoading(true);
      const response = await fetch(`https://benestjs-production.up.railway.app/api/seat/room/${roomId}`);
      const responseData = await response.json();
      const seatData = Array.isArray(responseData) ? responseData : responseData.data || [];

      const mapStatus = (status: number) => {
        switch (status) {
          case 1: return "available";
          case 2: return "reserved";
          case 3: return "occupied";
          default: return "available";
        }
      };

      const transformedSeats = seatData
        .map((apiSeat: any) => {
          if (!apiSeat) return null;
          return {
            id: apiSeat.id,
            row: apiSeat.seat_row,
            column: apiSeat.seat_column,
            status: mapStatus(apiSeat.status),
            seat_type: apiSeat.seatType,
          };
        })
        .filter(Boolean);

      setSeats(transformedSeats as UserSeat[]);
    } catch (error) {
      setSeats([]);
      console.error("Error fetching seats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (roomId) fetchSeats(roomId);
  }, [roomId]);

  return {
    seats,
    loading,
    refetch: () => roomId && fetchSeats(roomId),
  };
} 