'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useUserSeats } from '@/hooks/features/use-user-seats';
import type { Seat as SeatMapSeat } from '@/components/features/seat/SeatMap/SeatMap.types';

const SeatMap = dynamic(() => import('@/components/features/seat/SeatMap'), { ssr: false });

export default function SeatPage() {
  // Lấy roomId từ router, params, hoặc hardcode để test
  const roomId = 1;

  const { seats: userSeats, loading } = useUserSeats(roomId);

  // Mapping UserSeat sang SeatMapProps.Seat
  const seats: SeatMapSeat[] = userSeats.map((s) => {
    let type: 'standard' | 'vip' | 'couple' = 'standard';
    const t = s.seat_type?.seat_type_name?.toLowerCase();
    if (t === 'vip' || t === 'couple') type = t;
    let status: 'available' | 'occupied' = 'available';
    if (s.status === 'reserved' || s.status === 'occupied') status = 'occupied';
    return {
      id: s.id,
      row: s.row,
      number: Number(s.column),
      status,
      type,
      price: s.seat_type ? parseInt(s.seat_type.seat_type_price) : 45000,
    };
  });

  // State cho ghế đã chọn
  const [selectedSeats, setSelectedSeats] = useState<SeatMapSeat[]>([]);

  // Xử lý chọn/bỏ chọn ghế
  const handleSelectSeat = (seat: SeatMapSeat) => {
    if (selectedSeats.find(s => s.id === seat.id)) {
      setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  return (
    <SeatMap
      seats={seats}
      selectedSeats={selectedSeats}
      onSeatSelect={handleSelectSeat}
      isLoading={loading}
    />
  );
} 