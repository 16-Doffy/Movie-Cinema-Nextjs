// TicketCard.tsx
import React from "react";
import { TicketCardClick } from "./TicketCardInfor.types";
import { ticketCardStyles as style } from "./TicketCardInfor.styles";
import { Ticket, Calendar, DollarSign } from "lucide-react";



export const OrderCard: React.FC<TicketCardClick> = ({
  ticket,
  onClick,
}) => {
  return (
    <div
      className={style.container}
      onClick={() => onClick?.(ticket.id.toString())}
    >
      {/* <div className={movieTitle}>{ticket.movieTitle}</div> */}
      {/* <div className={style.textInfo}>
        <p><span className={style.textTitle}>Movie:</span> {ticket.movieName}</p> */}
      {/* <p><span>Raw Date:</span> {ticket.rawDate}</p> */}
      {/* <p><span className={style.textTitle}>Formatted:</span> {ticket.date}</p>
        <p><span className={style.textTitle}>Price:</span> ${ticket.price.toFixed(2)}</p>
        <p><span className={style.textTitle}>Status:</span> {ticket.status}</p>
        <p><span className={style.textTitle}>Promotion:</span> {ticket.promotion}</p>
        <p><span className={style.textTitle}>Score:</span> {ticket.score}</p>

      </div> */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Movie */}
          <div className="flex items-center space-x-4">
            <Ticket className="w-6 h-6 text-[#ff1667]" />
            <div>
              <p className="text-sm text-muted-foreground">Movie:</p>
              <p className="font-medium text-lg text-foreground">{ticket.movieName}</p>
            </div>
          </div>
          {/* buy date */}
          <div className="flex items-center space-x-4">
            <Calendar className="w-6 h-6 text-[#ff1667]" />
            <div>
              <p className="text-sm text-muted-foreground">Date & Time</p>
              <p className="font-medium text-lg text-foreground">{ticket.date}</p>
            </div>
          </div>
          {/* Status */}
          <div className="flex items-center space-x-4">
            <Ticket className="w-6 h-6 text-[#ff1667]" />
            <div>
              <p className="text-sm text-muted-foreground">Status:</p>
              <p className="font-medium text-lg text-foreground">{ticket.status}</p>
            </div>
          </div>
          {/* Promotion */}
          <div className="flex items-center space-x-4">
            <Ticket className="w-6 h-6 text-[#ff1667]" />
            <div>
              <p className="text-sm text-muted-foreground">Promotion:</p>
              <p className="font-medium text-lg text-foreground">{ticket.promotion}</p>
            </div>
          </div>
        </div>
        {/* Right Column */}
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-6">
              {/* Price */}
              <div className="flex items-center space-x-4">
                <DollarSign className="w-6 h-6 text-[#ff1667]" />
                <div>
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="font-medium text-lg text-foreground">{ticket.price.toFixed(0)}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Ticket className="w-6 h-6 text-[#ff1667]" />
                {/* <div>
          <p className="text-sm text-muted-foreground">Point:</p>
          <p className="font-medium text-lg text-foreground">{ticket.score}</p>
        </div> */}
              </div>
            </div>


          </div>
        </div>
      </div>
    </div>
  );
};
