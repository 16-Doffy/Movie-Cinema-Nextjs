"use client";

import React from "react";
import { TicketInformation } from "@/components/tickets/TicketInformation";

interface TicketPageProps {
  params: {
    id: string;
  };
}

export default function TicketPage({ params }: TicketPageProps) {
  // This is mock data - in a real application, you would fetch this data from your API
  const ticketData = {
    ticketId: params.id,
    movieName: "The Dark Knight",
    showTime: "March 20, 2024 at 19:30",
    theater: "Theater 1 - IMAX",
    seats: ["A1", "A2"],
    price: 25.99,
  };

  return (
    // <div className="min-h-screen bg-background py-12">
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* <div className="container mx-auto px-4"> */}
        <h1 className="text-3xl font-bold text-center mb-2 text-foreground">Your Ticket</h1>
        <p className="text-muted-foreground text-center mb-8">Please keep this ticket for your reference</p>
        <TicketInformation {...ticketData} />
      </div>
    </div>
  );
} 