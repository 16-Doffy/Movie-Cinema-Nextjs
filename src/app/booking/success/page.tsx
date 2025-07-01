"use client";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import PageLayout from '@/components/common/PageLayout';
import BookingSuccess from '@/components/features/booking/BookingSuccess/BookingSuccess';
import { useSearchParams } from 'next/navigation';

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
  const searchParams = useSearchParams();
  const totalFromUrl = searchParams.get('total');

  useEffect(() => {
    if (typeof window !== "undefined") {
      const data = localStorage.getItem("latest_ticket");
      if (data) setTicket(JSON.parse(data));
    }
  }, []);

  // Ưu tiên lấy giá từ URL nếu có, nếu không thì lấy từ ticket, nếu không có thì là 0
  const price = totalFromUrl ? Number(totalFromUrl) : (ticket?.price ?? 0);

  return (
    <PageLayout>
      <BookingSuccess ticket={ticket ? { ...ticket, price } : null} backHref="/" homeHref="/" />
    </PageLayout>
  );
} 