"use client";

import { useState, useEffect } from "react";
import PaymentConfirmation from "./PaymentConfirmation";
import { getCinemaRoomMap } from "@/lib/cinema-rooms";
import { CinemaRoom } from "@/api/modules/cinema-rooms";
import { Promotion } from "@/api/types";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
} from "@/api/types";

interface BookingConfirmationContainerProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  loading: boolean;
  totalPrice: number;
  customerId: string;
  selectedPaymentMethod: string;
  selectedPromotion: Promotion | null;
  onBack: () => void;
  onPayment: (customerId: string | null, paymentMethodId: string, selectedPromotion?: Promotion | null) => void;
  onCustomerIdChange: (customerId: string) => void;
  onPaymentMethodChange: (paymentMethodId: string) => void;
  onPromotionSelect: (promotion: Promotion | null) => void;
}

export const BookingConfirmationContainer = (
  props: BookingConfirmationContainerProps
) => {
  const [cinemaRoomMap, setCinemaRoomMap] = useState<
    Record<number, CinemaRoom>
  >({});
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
    <PaymentConfirmation
      {...props}
      getCinemaRoomName={getCinemaRoomName}
      onPayment={(customerId, paymentMethodId) =>
        props.onPayment(customerId, paymentMethodId, props.selectedPromotion)
      }
    />
  );
};
