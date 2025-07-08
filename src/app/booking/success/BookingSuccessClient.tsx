"use client";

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

export default function BookingSuccessClient() {
  const [ticket, setTicket] = useState<TicketInfo | null>(null);
  const searchParams = useSearchParams();
  const totalFromUrl = searchParams.get('total');
  const orderIdFromUrl = searchParams.get('orderId');

  useEffect(() => {
    if (typeof window !== "undefined") {
      const data = localStorage.getItem("latest_ticket");
      if (data) {
        const ticketData = JSON.parse(data);
        // Nếu có orderId trên URL thì ghi đè ticketId bằng orderId đó
        if (orderIdFromUrl) {
          setTicket({ ...ticketData, ticketId: orderIdFromUrl });
        } else {
          setTicket(ticketData);
        }
      }
    }
  }, [orderIdFromUrl]);

  // Ưu tiên lấy giá từ URL nếu có, nếu không thì lấy từ ticket, nếu không có thì là 0
  const price = totalFromUrl ? Number(totalFromUrl) : (ticket?.price ?? 0);

  return (
    <PageLayout>
      <BookingSuccess ticket={ticket ? { ...ticket, price } : null} backHref="/" homeHref="/" orderIdFromUrl={orderIdFromUrl} />
    </PageLayout>
  );
} 