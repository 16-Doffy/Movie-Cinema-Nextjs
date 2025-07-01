"use client";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import PageLayout from '@/components/common/PageLayout';
import BookingSuccess from '@/components/features/booking/BookingSuccess/BookingSuccess';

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

  useEffect(() => {
    if (typeof window !== "undefined") {
      const data = localStorage.getItem("latest_ticket");
      if (data) setTicket(JSON.parse(data));
    }
  }, []);

  return (
    <PageLayout>
      <BookingSuccess ticket={ticket} backHref="/" homeHref="/" />
    </PageLayout>
  );
} 