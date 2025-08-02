"use client";

import React, { useEffect, useState } from "react";
import TicketCard from "@/components/features/tickets/TicketCard/indexInfor";
import { getOrderByOrderId, OrderResponse } from "@/api/modules/order";

type Ticket = {
  id: string;
  movieTitle: string;
  showtime: string;
  purchaseDate: string;
  totalAmount: number;
  seats: Array<{ id: string; seat_row: string; seat_column: string }>;
  status: string;
};

type TicketPageProps = {
  params: Promise<{ id: string }>;
};

function mapOrderToTicket(order: OrderResponse): Ticket {
  return {
    id: String(order.id),
    movieTitle: order.movie?.name || "",
    showtime: order.schedule
      ? `${new Date(order.schedule.start_time).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" })} - ${new Date(order.schedule.end_time).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" })}`
      : "",
    purchaseDate: order.order_date,
    totalAmount: Number(order.total_prices),
    seats: order.orderDetails?.map((d) => d.seat) || [],
    status: order.status,
  };
}

export default function TicketPage({ params }: TicketPageProps) {
  const { id } = React.use(params);
  const [ticket, setTicket] = useState<Ticket | null>(null);

  useEffect(() => {
    getOrderByOrderId(id).then((data) => {
      if (data) setTicket(mapOrderToTicket(data));
    });
  }, [id]);

  if (!ticket) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 md:py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl md:text-4xl font-extrabold text-center mb-2 text-[#ff1667] drop-shadow-lg tracking-wide">
          Your Order Details
        </h1>
      <p className="text-muted-foreground text-center mb-8 text-sm md:text-base">
          Please keep this ticket for your reference
        </p>
        <TicketCard ticket={ticket} />
      </div>
    </div>
  );
}