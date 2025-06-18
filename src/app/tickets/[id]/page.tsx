"use client";

import React from "react";
import TicketCard from "@/components/features/tickets/TicketCard";

interface TicketPageProps {
  params: {
    id: string;
  };
}

export default function TicketPage({ params }: TicketPageProps) {
  // This is mock data - in a real application, you would fetch this data from your API
  const ticket = {
    id: params.id,
    movieTitle: "The Dark Knight",
    showtime: "March 20, 2024 at 19:30",
    purchaseDate: "Theater 1 - IMAX",
    totalAmount: 25.99,
    seats: [
      { row: "A", number: 1, type: "standard" as const },
      { row: "A", number: 2, type: "standard" as const },
    ],
    status: "active" as const,
  };

  return (
    // <div className="min-h-screen bg-background py-12">
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* <div className="container mx-auto px-4"> */}
        <h1 className="text-3xl font-bold text-center mb-2 text-foreground">Your Ticket</h1>
        <p className="text-muted-foreground text-center mb-8">Please keep this ticket for your reference</p>
        <TicketCard ticket={ticket} />
      </div>
    </div>
  );
} 