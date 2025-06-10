"use client";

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
  CheckCircle2,
  ArrowLeft,
  Ticket,
  Home,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useHoldTimer } from "../useHoldTimer";

interface TicketInfo {
  ticketId: string;
  movieName: string;
  showTime: string;
  theater: string;
  seats: string[];
  price: number;
}

export default function BookingSuccessPage() {
  const [ticket, setTicket] = useState<TicketInfo | null>(null);
  const { resetHold } = useHoldTimer();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const data = localStorage.getItem("latest_ticket");
      if (data) setTicket(JSON.parse(data));
      resetHold();
    }
  }, [resetHold]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/12">
      {/* Background Patterns */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-60 animate-bubble-shift"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-10"></div>

      <div className="container mx-auto px-4 py-8 relative">
        {/* Back Button */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center glass-effect-strong text-muted-foreground hover:text-primary px-4 py-2 rounded-full transition-all duration-300 hover:shadow-lg group"
          >
            <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </div>

        <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="w-full max-w-md animate-fade-in">
            {/* Success Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 glass-effect-ultra rounded-full mb-6 border border-primary/30 animate-bubble-pulse shadow-xl">
                <CheckCircle2 className="h-8 w-8 md:h-10 md:w-10 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                Booking Confirmed!
              </h1>
              <p className="text-sm md:text-base text-muted-foreground">
                Your movie tickets have been successfully booked
              </p>
            </div>

            {/* Success Card */}
            <Card className="glass-effect-ultra border border-primary/20 shadow-2xl shadow-primary/10 animate-fade-in-up animation-delay-200">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-xl md:text-2xl text-center text-foreground">
                  Thank You!
                </CardTitle>
                <CardDescription className="text-center text-sm md:text-base">
                  Your booking details have been sent to your email
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="glass-effect p-4 md:p-6 rounded-xl text-center">
                  <Ticket className="h-8 w-8 md:h-12 md:w-12 mx-auto mb-4 text-primary" />
                  {ticket ? (
                    <div className="space-y-2 mb-4">
                      <div className="font-bold text-lg md:text-xl text-foreground">{ticket.movieName}</div>
                      <div className="text-sm md:text-base text-muted-foreground">{ticket.showTime} - {ticket.theater}</div>
                      <div className="text-sm md:text-base text-muted-foreground">Seats: {ticket.seats.join(", ")}</div>
                      <div className="text-sm md:text-base text-primary font-semibold">Price: ${ticket.price}</div>
                    </div>
                  ) : null}
                  <p className="text-sm md:text-base text-muted-foreground mb-4">
                    Please show your booking confirmation at the cinema counter
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    A confirmation email has been sent to your registered email address
                  </p>
                </div>

                <div className="flex flex-col space-y-3">
                  <Button
                    asChild
                    className="w-full h-10 md:h-12 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.02] font-medium text-base md:text-lg"
                  >
                    <Link href="/">
                      <Home className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                      Return to Home
                    </Link>
                  </Button>
                  {ticket && (
                    <Button
                      asChild
                      variant="outline"
                      className="w-full h-10 md:h-12 rounded-xl border-primary text-primary font-medium text-base md:text-lg"
                    >
                      <Link href={`/tickets/${ticket.ticketId}`}>
                        Xem chi tiết vé
                      </Link>
                    </Button>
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