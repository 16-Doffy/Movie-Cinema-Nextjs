// TicketCard.tsx
import React from "react";
import { TicketCardClick } from "./TicketCardInfor.types";
import { ticketCardStyles as style } from "./TicketCardInfor.styles";
import { Ticket, Calendar, DollarSign } from "lucide-react";



export const OrderCard: React.FC<TicketCardClick> = ({
  ticket,
  onClick,
}) => {
  // console.log("Ticket passed to OrderCard:", ticket);
  return (
    <div className="relative bg-[#18171c] border border-[#ff1667] rounded-xl p-4 pt-12 space-y-4 text-sm text-muted-foreground cursor-pointer hover:shadow transition-shadow" onClick={() => onClick?.(ticket.id.toString())}>
  {/* Title Label on Border */}
  <p className={style.OrderTitle}>
    {ticket.movieName}
  </p>

  {/* 3 Columns Layout */}
  <div className="flex items-stretch gap-x-4">
    {/* Left 2/3 Columns */}
    <div className="grid grid-cols-2 gap-y-4 gap-x-6 flex-1">
      {/* Left Column */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="shrink-0 w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-[#ff1667]" />
          <span className={`${style.OrderDate} leading-none`}>
            {ticket.date}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="shrink-0 w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-[#ff1667]" />
          <span className={`${style.OrderDate} leading-none`}>
            {ticket.startTime} - {ticket.endTime}
          </span>
        </div>
      </div>

      {/* Middle Column */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <DollarSign className="shrink-0 w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-[#ff1667]" />
          <span className={`${style.OrderDate} leading-none`}>
            {ticket.price.toLocaleString()} VND
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Ticket className="shrink-0 w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-[#ff1667]" />
          <span className={`${style.OrderDate} leading-none`}>
            {ticket.promotion}
          </span>
        </div>
      </div>
    </div>

    {/* Divider and Status */}
    <div className="relative w-[80px] flex items-center justify-center pl-2 ">
      {/* Long Vertical Divider */}
      <div className="absolute top-0 bottom-0 left-0 w-px bg-[#ff1667]" />

      <span className={`${style.OrderDate} leading-none`}>
        {ticket.status}
      </span>
    </div>
  </div>
</div>


  );
};
