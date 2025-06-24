"use client";
import React, { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";
import { TicketCardProps } from "./TicketCardInfor.types";
import { ticketCardStyles } from "./TicketCardInfor.styles";
import { Ticket, Calendar, MapPin, DollarSign, Armchair } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";

// TicketCardHeader nội bộ
const TicketCardHeader: React.FC<{ movieName: string; className?: string }> = ({ movieName, className }) => (
  <div>
    <div className="absolute inset-0 bg-bubble-pattern-subtle opacity-[0.03] animate-bubble-shift pointer-events-none" />
    <div className="relative flex justify-between items-start">
      <div className="space-y-2">
        <h2 className={`text-3xl sm:text-4xl font-bold tracking-tight text-foreground break-words whitespace-normal text-center md:text-left ${className}`}>{movieName}</h2>
      </div>
    </div>
  </div>
);

// QRCodeModal nội bộ
const QRCodeModal: React.FC<{ ticketId: string; onClose: () => void }> = ({ ticketId, onClose }) => (
  <AnimatePresence>
    <motion.div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white p-6 rounded-xl shadow-xl"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onClick={e => e.stopPropagation()}
      >
        <QRCodeSVG
          value={ticketId}
          size={256}
          bgColor="#ffffff"
          fgColor="#000000"
          level="H"
          includeMargin={true}
          imageSettings={{
            src: "/icon.svg",
            height: 48,
            width: 48,
            excavate: true,
          }}
        />
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

// TicketCardQRCode nội bộ
const TicketCardQRCode: React.FC<{ ticketId: string; onShowModal: () => void }> = ({ ticketId, onShowModal }) => (
  <div className="min-w-[96px] mt-4 cursor-pointer" onClick={onShowModal}>
    <QRCodeSVG
      value={ticketId}
      size={100}
      bgColor="#ffffff"
      fgColor="#000000"
      level="H"
      includeMargin={true}
      imageSettings={{
        src: "/icon.svg",
        height: 32,
        width: 32,
        excavate: true,
      }}
    />
  </div>
);

// TicketCardDetails nội bộ
const TicketCardDetails: React.FC<{
  ticketId: string;
  showTime: string;
  theater: string;
  seats: string[];
  price: number;
  renderQRCode?: () => React.ReactNode;
}> = ({ ticketId, showTime, theater, seats, price, renderQRCode }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
    {/* Left Column */}
    <div className="space-y-6">
      {/* Ticket ID */}
      <div className="flex items-center space-x-4">
        <Ticket className="w-6 h-6 text-[#ff1667]" />
        <div>
          <p className="text-sm text-muted-foreground">Ticket ID</p>
          <p className="font-medium text-lg text-foreground">{ticketId}</p>
        </div>
      </div>
      {/* ShowTime */}
      <div className="flex items-center space-x-4">
        <Calendar className="w-6 h-6 text-[#ff1667]" />
        <div>
          <p className="text-sm text-muted-foreground">Date & Time</p>
          <p className="font-medium text-lg text-foreground">{showTime}</p>
        </div>
      </div>
      {/* Theater */}
      <div className="flex items-center space-x-4">
        <MapPin className="w-6 h-6 text-[#ff1667]" />
        <div>
          <p className="text-sm text-muted-foreground">Theater</p>
          <p className="font-medium text-lg text-foreground">{theater}</p>
        </div>
      </div>
    </div>
    {/* Right Column */}
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-6">
          {/* Seats */}
          <div className="flex items-center space-x-4">
            <Armchair className="w-7 h-7 text-[#ff1667]" />
            <div>
              <p className="text-sm text-muted-foreground">Seats</p>
              <p className="font-medium text-lg text-foreground">{seats.join(", ")}</p>
            </div>
          </div>
          {/* Price */}
          <div className="flex items-center space-x-4">
            <DollarSign className="w-6 h-6 text-[#ff1667]" />
            <div>
              <p className="text-sm text-muted-foreground">Price</p>
              <p className="font-medium text-lg text-foreground">${price.toFixed(2)}</p>
            </div>
          </div>
        </div>
        {/* QR code */}
        {renderQRCode && renderQRCode()}
      </div>
    </div>
  </div>
);

// TicketCardActions nội bộ
const TicketCardActions: React.FC<{
  onDownload: () => void;
  buttonRef: React.RefObject<HTMLDivElement | null>;
  className?: string;
  buttonClass?: string;
}> = ({ onDownload, buttonRef, className, buttonClass }) => (
  <div
    ref={buttonRef}
    className={className || "flex flex-col sm:flex-row justify-end sm:space-x-4 space-y-2 sm:space-y-0 pt-8 mt-8 border-t border-border"}
  >
    <button
      onClick={onDownload}
      className={
        buttonClass ||
        "w-full sm:w-auto px-8 py-3 bg-[#ff1667] hover:bg-[#e0145c] text-white rounded-2xl font-bold text-lg shadow-lg transition-colors duration-200 border-none outline-none focus:ring-2 focus:ring-[#ff1667]/50"
      }
      type="button"
    >
      Download Ticket
    </button>
  </div>
);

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