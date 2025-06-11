"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Ticket,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  CreditCard,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useHoldTimer } from "../useHoldTimer";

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

  // Mock booking details - In real app, this would come from your state management or API
  const bookingDetails: BookingDetails = {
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

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      // Redirect to payment page
      router.push("/booking/payment");
    } catch (err) {
      setError("Booking failed. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      <div className="container mx-auto px-4 py-8 relative">
        {/* Back Button */}
        <div className="mb-8">
          <Link
            href="/seat"
            className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-4 py-2 rounded-full transition-all duration-300 hover:shadow-lg group"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Booking
          </Link>
        </div>

        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="w-full max-w-2xl animate-fade-in">
            {/* Header Section */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 glass-effect-ultra rounded-full mb-6 border border-primary/30 animate-bubble-pulse shadow-xl">
                <Ticket className="h-8 w-8 md:h-10 md:w-10 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                Confirm Your Booking
              </h1>
              <p className="text-sm md:text-base text-muted-foreground">
                Please review your booking details before confirming
              </p>
            </div>

            {/* Booking Details Card */}
            <Card className="glass-effect-ultra border border-primary/20 shadow-2xl shadow-primary/10 animate-fade-in-up animation-delay-200">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-xl md:text-2xl text-center text-foreground">
                  Booking Details
                </CardTitle>
                <CardDescription className="text-center text-sm md:text-base">
                  Review your booking information
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Movie Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="space-y-4">
                    <div className="glass-effect p-3 md:p-4 rounded-xl">
                      <h3 className="font-semibold text-sm md:text-base mb-2">Movie Information</h3>
                      <div className="space-y-2 text-sm md:text-base">
                        <div className="flex items-center text-muted-foreground">
                          <Ticket className="h-4 w-4 mr-2" />
                          <span>{bookingDetails.movieName}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span>{bookingDetails.date}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="h-4 w-4 mr-2" />
                          <span>{bookingDetails.time}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <span className="ml-6">Screen: {bookingDetails.screen}</span>
                        </div>
                      </div>
                    </div>

                    <div className="glass-effect p-3 md:p-4 rounded-xl">
                      <h3 className="font-semibold text-sm md:text-base mb-2">Seat Information</h3>
                      <div className="space-y-2 text-sm md:text-base">
                        <div className="flex items-center text-muted-foreground">
                          <span>Selected Seats: {bookingDetails.seats.join(", ")}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <span>Price per Ticket: ${bookingDetails.pricePerTicket}</span>
                        </div>
                        <div className="flex items-center font-semibold text-primary">
                          <span>Total Price: ${bookingDetails.totalPrice}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="glass-effect p-3 md:p-4 rounded-xl">
                      <h3 className="font-semibold text-sm md:text-base mb-2">Personal Information</h3>
                      <div className="space-y-2 text-sm md:text-base">
                        <div className="flex items-center text-muted-foreground">
                          <User className="h-4 w-4 mr-2" />
                          <span>{bookingDetails.fullName}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Mail className="h-4 w-4 mr-2" />
                          <span>{bookingDetails.email}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <CreditCard className="h-4 w-4 mr-2" />
                          <span>{bookingDetails.identityCardNumber}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <Phone className="h-4 w-4 mr-2" />
                          <span>{bookingDetails.phoneNumber}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="flex items-center justify-center p-3 md:p-4 bg-destructive/10 text-destructive rounded-xl text-sm md:text-base">
                    <AlertCircle className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                    {error}
                  </div>
                )}

                {/* Confirm Button */}
                <Button
                  onClick={handleConfirmBooking}
                  className="w-full h-10 md:h-12 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.02] font-medium text-base md:text-lg"
                  disabled={isSubmitting || expired}
                >
                  {isSubmitting ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                      Confirming...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                      Confirm Booking
                    </div>
                  )}
                </Button>
                <div className="mt-4 text-center">
                  {expired ? (
                    <>
                      <span className="text-destructive font-semibold block mb-2">Hết thời gian giữ ghế. Vui lòng đặt lại!</span>
                      <Button asChild variant="outline" className="mt-2">
                        <Link href="/seat">Chọn lại ghế</Link>
                      </Button>
                    </>
                  ) : (
                    <span className="text-primary font-semibold">Thời gian giữ ghế: {Math.floor(secondsLeft/60).toString().padStart(2,'0')}:{(secondsLeft%60).toString().padStart(2,'0')}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 