 // TicketCard.tsx
import React from "react";
import { TicketCardClick } from "./TicketCardInfor.types";
import { cardContainer, movieTitle, infoText, labelText } from "./TicketCard.styles";



export const TicketCard: React.FC<TicketCardClick> = ({
  ticket,
  onClick,
}) => {
  return (
    <div
      className={cardContainer}
      onClick={() => onClick?.(ticket.id.toString())}
    >
      {/* <div className={movieTitle}>{ticket.movieTitle}</div> */}
      <div className={infoText}>
        <p><span className={labelText}>Movie:</span> {ticket.movieName}</p>
        {/* <p><span>Raw Date:</span> {ticket.rawDate}</p> */}
        <p><span>Formatted:</span> {ticket.date}</p>
        <p><span className={labelText}>Price:</span> ${ticket.price.toFixed(2)}</p>
        <p><span className={labelText}>Status:</span> {ticket.status}</p>
        <p><span className={labelText}>Promotion:</span> {ticket.promotion}</p>
        <p><span className={labelText}>Score:</span> {ticket.score}</p>

      </div>
    </div>
  );
};
