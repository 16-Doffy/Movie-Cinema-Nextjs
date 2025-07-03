"use client";

import { useState, useEffect } from "react";
import { MovieSelection } from "./MovieSelection";
import { getCinemaRoomMap } from "@/lib/cinema-rooms";
import { CinemaRoom } from "@/api/modules/cinema-rooms";
import type { EmployeeBookingMovie, EmployeeBookingSchedule } from "@/api/types";

interface MovieScheduleContainerProps {
  movies: EmployeeBookingMovie[];
  schedules: EmployeeBookingSchedule[];
  schedulesTimeout: boolean;
  selectedDate: string;
  availableDates: string[];
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  onDateSelection: (date: string) => void;
  onMovieSelect: (movie: EmployeeBookingMovie) => void;
  onScheduleSelect: (schedule: EmployeeBookingSchedule) => void;
  onNext: () => void;
}

export const MovieScheduleContainer = (props: MovieScheduleContainerProps) => {
  const [cinemaRoomMap, setCinemaRoomMap] = useState<Record<number, CinemaRoom>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const roomMap = await getCinemaRoomMap();
        setCinemaRoomMap(roomMap);
      } catch (error) {
        console.error("Error fetching cinema rooms:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  // Helper function to get cinema room name
  const getCinemaRoomName = (roomId: number): string => {
    const room = cinemaRoomMap[roomId];
    return room?.cinema_room_name || `Room ${roomId}`;
  };

  return (
    <MovieSelection
      {...props}
      getCinemaRoomName={getCinemaRoomName}
    />
  );
}; 