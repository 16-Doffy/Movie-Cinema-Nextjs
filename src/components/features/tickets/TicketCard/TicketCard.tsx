"use client";
import React, { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";
import { TicketCardHeader } from "./TicketCardHeader";
import { TicketCardQRCode } from "./TicketCardQRCode";
import { QRCodeModal } from "./QRCodeModal";
import { TicketCardProps } from "./TicketCard.types";
import { Calendar, MapPin, Ticket as TicketIcon, DollarSign } from "lucide-react";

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
        <div className="bg-[#ff1667] p-8 rounded-t-2xl">
          <h2 className="text-4xl font-extrabold text-[#18171c] tracking-tight text-center md:text-left">
            {ticket.movieTitle}
          </h2>
        </div>
        {/* Content Section */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Ticket ID */}
              <div className="flex items-center space-x-4">
                <TicketIcon className="w-6 h-6 text-[#ff1667]" />
                <div>
                  <p className="text-sm text-zinc-400">Ticket ID</p>
                  <p className="font-bold text-lg text-white">{ticket.id}</p>
                </div>
              </div>
              {/* ShowTime */}
              <div className="flex items-center space-x-4">
                <Calendar className="w-6 h-6 text-[#ff1667]" />
                <div>
                  <p className="text-sm text-zinc-400">Date & Time</p>
                  <p className="font-bold text-lg text-white">{ticket.showtime}</p>
                </div>
              </div>
              {/* Theater */}
              <div className="flex items-center space-x-4">
                <MapPin className="w-6 h-6 text-[#ff1667]" />
                <div>
                  <p className="text-sm text-zinc-400">Theater</p>
                  <p className="font-bold text-lg text-white">{ticket.purchaseDate}</p>
                </div>
              </div>
            </div>
            {/* Right Column */}
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-6">
                  {/* Seats */}
                  <div className="flex items-center space-x-4">
                    <TicketIcon className="w-6 h-6 text-[#ff1667]" />
                    <div>
                      <p className="text-sm text-zinc-400">Seats</p>
                      <p className="font-bold text-lg text-white">{ticket.seats.map(seat => `${seat.row}${seat.number}`).join(", ")}</p>
                    </div>
                  </div>
                  {/* Price */}
                  <div className="flex items-center space-x-4">
                    <DollarSign className="w-6 h-6 text-[#ff1667]" />
                    <div>
                      <p className="text-sm text-zinc-400">Price</p>
                      <p className="font-bold text-lg text-white">${ticket.totalAmount.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                {/* QR Code */}
                <div className="min-w-[96px] mt-4 cursor-pointer" onClick={() => setShowQRModal(true)}>
                  <TicketCardQRCode ticketId={ticket.id} onShowModal={() => setShowQRModal(true)} />
                </div>
              </div>
            </div>
          </div>
          {/* Action Button */}
          <div ref={buttonRef} className="flex justify-end pt-8 mt-8 border-t border-zinc-700">
            <button
              onClick={handleDownload}
              className="px-8 py-2 rounded-xl bg-[#ff1667] hover:bg-[#e0135b] text-white font-semibold text-lg shadow-md transition-colors"
            >
              Download Ticket
            </button>
          </div>
        </div>
      </div>
      {showQRModal && (
        <QRCodeModal ticketId={ticket.id} onClose={() => setShowQRModal(false)} />
      )}
    </div>
  );
};

export default TicketCard; 