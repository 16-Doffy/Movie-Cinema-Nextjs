 // TicketCard.tsx
import React from "react";
import { TicketCardClick } from "./TicketCardInfor.types";
import {ticketCardStyles as style}  from "./TicketCardInfor.styles";



export const TicketCard: React.FC<TicketCardClick> = ({
  ticket,
  onClick,
}) => {
  return (
    <div
      className={style.OrderContainer}
      onClick={() => onClick?.(ticket.id.toString())}
    >
      {/* <div className={movieTitle}>{ticket.movieTitle}</div> */}
      <div className={style.textInfo}>
        <p><span className={style.textTitle}>Movie:</span> {ticket.movieName}</p>
        {/* <p><span>Raw Date:</span> {ticket.rawDate}</p> */}
        <p><span className={style.textTitle}>Formatted:</span> {ticket.date}</p>
        <p><span className={style.textTitle}>Price:</span> ${ticket.price.toFixed(2)}</p>
        <p><span className={style.textTitle}>Status:</span> {ticket.status}</p>
        <p><span className={style.textTitle}>Promotion:</span> {ticket.promotion}</p>
        <p><span className={style.textTitle}>Score:</span> {ticket.score}</p>

      </div>
    </div>
  );
};
