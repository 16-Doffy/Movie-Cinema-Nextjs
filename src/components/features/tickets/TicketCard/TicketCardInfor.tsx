"use client";
import React, { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";
import { TicketCardHeader } from "./TicketCardHeader";
import { TicketCardQRCode } from "./TicketCardQRCode";
import { QRCodeModal } from "./QRCodeModal";
import { TicketCardProps } from "./TicketCardInfor.types";
import { TicketCardDetails } from "./TicketCardDetails";
import { TicketCardActions } from "./TicketCardActions";
import { ticketCardStyles } from "./TicketCardInfor.styles";

const TicketCard: React.FC<TicketCardProps> = ({ ticket }) => {
  const ticketRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [showQRModal, setShowQRModal] = useState(false);

  const handleDownload = async () => {
    if (!ticketRef.current) return;
    if (buttonRef.current) {
      buttonRef.current.style.display = "none";
    }
    try {
      const dataUrl = await htmlToImage.toPng(ticketRef.current);
      saveAs(dataUrl, `ticket-${ticket.id}.png`);
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      if (buttonRef.current) {
        buttonRef.current.style.display = "";
      }
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0 animate-fade-in-up">
      <div ref={ticketRef} className={ticketCardStyles.container}>
        {/* Header Section */}
        <div className={ticketCardStyles.header}>
          <TicketCardHeader movieName={ticket.movieTitle} />
        </div>
        {/* Content Section */}
        <div className={ticketCardStyles.content}>
          <TicketCardDetails
            ticketId={ticket.id}
            showTime={ticket.showtime}
            theater={ticket.purchaseDate}
            seats={ticket.seats.map(seat => `${seat.row}${seat.number}`)}
            price={ticket.totalAmount}
            renderQRCode={() => (
              <TicketCardQRCode ticketId={ticket.id} onShowModal={() => setShowQRModal(true)} />
            )}
          />
          {/* Action Button */}
          <TicketCardActions onDownload={handleDownload} buttonRef={buttonRef} className={ticketCardStyles.footer} buttonClass={ticketCardStyles.button} />
        </div>
      </div>
      {showQRModal && (
        <QRCodeModal ticketId={ticket.id} onClose={() => setShowQRModal(false)} />
      )}
    </div>
  );
};

export default TicketCard; 