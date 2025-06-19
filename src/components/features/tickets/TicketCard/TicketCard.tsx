 // TicketCard.tsx
import React from "react";
import { TicketCardClick } from "./TicketCard.types";
import { cardContainer, movieTitle, infoText, labelText } from "./TicketCard.styles";



export const TicketCard: React.FC<TicketCardClick> = ({
  ticket,
  onClick,
}) => {
  return (
    <div
      className={cardContainer}
      onClick={() => onClick?.(ticket.id)}
    >
      <div className={movieTitle}>{ticket.movieTitle}</div>
      <div className={infoText}>
        <p><span className={labelText}>Date:</span> {ticket.showtime.split(" ")[0]}</p>
        <p><span className={labelText}>Time:</span> {ticket.showtime.split(" ")[1]}</p>
        <p><span className={labelText}>Seats:</span>{ticket.seat}</p>
        <p><span className={labelText}>Purchase Date:</span> {ticket.purchaseDate}</p>
        <p><span className={labelText}>Price:</span> ${ticket.price.toFixed(2)}</p>
        <p><span className={labelText}>Version:</span> {ticket.version}</p>
        <p><span className={labelText}>Status:</span> {ticket.status}</p>
        <p><span className={labelText}>Score:</span> {ticket.score}</p>
      </div>
    </div>
  );
};
