"use client";

import { useEffect, useState } from "react";
import PageLayout from '@/components/common/PageLayout';
import BookingSuccess from '@/components/features/booking/BookingSuccess/BookingSuccess';
import { useSearchParams } from 'next/navigation';
import { getOrderByOrderId } from '@/api/modules/order';

export default function BookingSuccessClient() {
  const [ticket, setTicket] = useState<any>(null);
  const searchParams = useSearchParams();
  const totalFromUrl = searchParams.get('total');
  const orderIdFromUrl = searchParams.get('orderId');

  useEffect(() => {
    if (orderIdFromUrl) {
      getOrderByOrderId(orderIdFromUrl).then(order => {
        if (order) {
          setTicket({
            ticketId: order.id,
            movieName: order.orderDetails?.[0]?.movie?.name || "",
            showTime: order.orderDetails?.[0]?.start_movie_time || "",
            theater: order.cinemaroom?.name || "",
            seats: order.orderDetails?.map(d => `${d.seat.seat_row}${d.seat.seat_column} - ${d.ticketType.ticket_name}`) || [],
            price: Number(order.total_prices) || 0,
          });
        }
      });
    }
  }, [orderIdFromUrl]);

  const price = totalFromUrl ? Number(totalFromUrl) : (ticket?.price ?? 0);

  return (
    <PageLayout>
      <BookingSuccess ticket={ticket ? { ...ticket, price } : null} backHref="/" homeHref="/" orderIdFromUrl={orderIdFromUrl} />
    </PageLayout>
  );
} 