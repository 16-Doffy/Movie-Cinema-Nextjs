"use client";
import React, { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";
import { TicketCardHeader } from "./TicketCardHeader";
import { TicketCardQRCode } from "./TicketCardQRCode";
import { QRCodeModal } from "./QRCodeModal";
import { TicketCardProps } from "./TicketCard.types";
import { TicketCardDetails } from "./TicketCardDetails";
import { TicketCardActions } from "./TicketCardActions";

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
      <div ref={ticketRef} className="rounded-2xl overflow-hidden shadow-2xl border border-pink-700/30 bg-[#18171c]">
        {/* Header Section */}
        <div >
         <TicketCardHeader movieName={ticket.movieTitle} />
        </div>
        {/* Content Section */}
        <div className="p-8">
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
          <TicketCardActions onDownload={handleDownload} buttonRef={buttonRef} />
        </div>
      </div>
      {showQRModal && (
        <QRCodeModal ticketId={ticket.id} onClose={() => setShowQRModal(false)} />
      )}
    </div>
  );
};

export default TicketCard; 