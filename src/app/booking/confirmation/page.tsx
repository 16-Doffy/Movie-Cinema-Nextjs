"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useHoldTimer } from "../useHoldTimer";
import PageLayout from "@/components/common/PageLayout";
import BackButton from "@/components/common/BackButton";
import BookingConfirmation from "@/components/features/booking/BookingConfirmation";

interface BookingDetails {
  movieName: string;
  screen: string;
  date: string;
  time: string;
  seats: string[];
  pricePerTicket: number;
  totalPrice: number;
  fullName: string;
  email: string;
  identityCardNumber: string;
  phoneNumber: string;
}

export default function BookingConfirmationPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { secondsLeft, expired } = useHoldTimer();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasReloaded = localStorage.getItem('booking_confirmation_reloaded');
      if (!hasReloaded) {
        localStorage.setItem('booking_confirmation_reloaded', 'true');
        window.location.reload();
      } else {
        localStorage.removeItem('booking_confirmation_reloaded');
      }
    }
  }, []);

  const bookingDetails = {
    movieName: "The Dark Knight",
    screen: "Screen 1",
    date: "2024-03-20",
    time: "19:30",
    seats: ["A1", "A2"],
    pricePerTicket: 15.99,
    totalPrice: 31.98,
    fullName: "John Doe",
    email: "john.doe@example.com",
    identityCardNumber: "123456789",
    phoneNumber: "+1234567890",
  };

  const mappedBooking = {
    bookingId: "ABC123",
    movieTitle: bookingDetails.movieName,
    showtime: `${bookingDetails.date} ${bookingDetails.time}`,
    seats: bookingDetails.seats.map((seat) => ({
      row: seat[0],
      number: Number(seat.slice(1)),
      type: "Standard",
    })),
    totalAmount: bookingDetails.totalPrice,
    status: "pending" as const,
    purchaseDate: "2024-03-19",
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      router.push("/booking/payment");
    } catch (err) {
      setError("Booking failed. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageLayout>
      <div className="px-4 pt-6">
        <BackButton href="/booking/food" label="Back to Booking" />
      </div>
      <div className="w-full max-w-3xl mx-auto px-4">
        <BookingConfirmation
          booking={mappedBooking}
          onPrint={() => {}}
          onCancel={() => router.push("/seat")}
          isLoading={isSubmitting}
          error={error ?? undefined}
        />
        <div className="mt-6 flex flex-col items-center">
          <Button
            onClick={handleConfirmBooking}
            disabled={isSubmitting || expired}
            className="mb-2"
          >
            {isSubmitting ? "Đang xác nhận..." : "Xác nhận đặt vé"}
          </Button>
          <div className="text-center">
            {expired ? (
              <>
                <span className="text-destructive font-semibold block mb-2">
                  Hết thời gian giữ ghế. Vui lòng đặt lại!
                </span>
                <Button asChild variant="outline" className="mt-2">
                  <Link href="/seat">Chọn lại ghế</Link>
                </Button>
              </>
            ) : (
              <span className="text-primary font-semibold">
                Thời gian giữ ghế:{" "}
                {Math.floor(secondsLeft / 60)
                  .toString()
                  .padStart(2, "0")}
                :{(secondsLeft % 60).toString().padStart(2, "0")}
              </span>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
