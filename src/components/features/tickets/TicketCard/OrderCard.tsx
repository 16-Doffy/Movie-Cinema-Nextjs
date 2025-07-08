 // TicketCard.tsx
import React from "react";
import { TicketCardClick } from "./TicketCardInfor.types";
import {ticketCardStyles as style}  from "./TicketCardInfor.styles";
import { Ticket, Calendar, MapPin, DollarSign, Armchair } from "lucide-react";



export const TicketCard: React.FC<TicketCardClick> = ({
  ticket,
  onClick,
}) => {
  return (
    <div
  className="bg-[#18171c] border border-[#ff1667] rounded-xl p-4 space-y-4 text-sm text-muted-foreground cursor-pointer hover:shadow transition-shadow"
  onClick={() => onClick?.(ticket.id.toString())}
>
  {/* Title */}
  <p className={style.OrderTitle}>{ticket.movieName}</p>

  {/* Two Columns */}
  <div className="grid grid-cols-2 gap-y-4 gap-x-8">
    {/* Left Column */}
    <div className="flex flex-col gap-6 flex-1">
      {/* Date */}
      <div className="flex gap-1">
        <Calendar className="w-5 h-5 text-[#ff1667]" />
        <span className={style.OrderDate}>{ticket.date}</span>
      </div>
    </div>

    {/* Right Column */}
    <div className="flex flex-col gap-6 flex-1">
      {/* Price */}
      <div className="flex" >
        <DollarSign className="w-5 h-5 text-[#ff1667]" />
        <span className={style.OrderDate}>{ticket.price.toLocaleString()} đ</span>
      </div>

      {/* Promotion */}
      {ticket.promotion && (
        <div className="flex ">
          <Ticket className="w-5 h-5 text-[#ff1667]" />
          <span  className={style.OrderDate}>{ticket.promotion}</span>
        </div>
      )}
    </div>
  </div>
</div>

  );
};
