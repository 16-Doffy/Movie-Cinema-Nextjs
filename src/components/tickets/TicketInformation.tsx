"use client";
import { useRef } from "react";
let htmlToImage: typeof import("html-to-image") | null = null;
if (typeof window !== "undefined") {
  import("html-to-image").then(mod => {
    htmlToImage = mod;
  });
}
import { saveAs } from "file-saver";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Ticket, DollarSign, Star, Tag } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SeatType, TicketType } from "@/api/types";

interface TicketInformationProps {
  ticketId: string;
  movieName: string;
  showTime: string;
  theater: string;
  seats: string[];
  price: number;
  seatType?: SeatType;
  ticketType?: TicketType;
}

export function TicketInformation({
  ticketId,
  movieName,
  showTime,
  theater,
  seats,
  price,
  seatType,
  ticketType,
}: TicketInformationProps) {
  const ticketRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!ticketRef.current || !htmlToImage) return;
    if (buttonRef.current) {
      buttonRef.current.style.display = "none";
    }
    try {
      const dataUrl = await htmlToImage.toPng(ticketRef.current);
      saveAs(dataUrl, `ticket-${ticketId}.png`);
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      // Hiện lại nút sau khi render xong
      if (buttonRef.current) {
        buttonRef.current.style.display = "";
      }
    }
  };
  const buttonRef = useRef<HTMLDivElement>(null);
  const [showQRModal, setShowQRModal] = useState(false);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0 animate-fade-in-up">
      <Card ref={ticketRef} className="overflow-hidden bg-card border-border">
        {/* Header Section with Movie Name */}
        <div className="relative p-8 bg-primary hover:bg-primary/90 to-accent/20 border-b border-border">
          <div className="absolute inset-0 bg-bubble-pattern-subtle opacity-[0.03] animate-bubble-shift pointer-events-none" />
          <div className="relative flex justify-between items-start">
            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground break-words whitespace-normal text-center md:text-left">
                {movieName}
              </h2>
            </div>
          </div>
        </div>

        {/* Ticket Details Section */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Ticket ID */}
              <div className="flex items-center space-x-4">
                <Ticket className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Ticket ID</p>
                  <p className="font-medium text-lg text-foreground">
                    {ticketId}
                  </p>
                </div>
              </div>
              {/* ShowTime */}
              <div className="flex items-center space-x-4">
                <Calendar className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Date & Time</p>
                  <p className="font-medium text-lg text-foreground">
                    {showTime}
                  </p>
                </div>
              </div>
              {/* Theater */}
              <div className="flex items-center space-x-4">
                <MapPin className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Theater</p>
                  <p className="font-medium text-lg text-foreground">
                    {theater}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column with QR Code */}
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-6">
                  {/* Seats */}
                  <div className="flex items-center space-x-4">
                    <Ticket className="w-6 h-6 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Seats</p>
                      <p className="font-medium text-lg text-foreground">
                        {seats.join(", ")}
                      </p>
                      {seatType && (
                        <p className="text-sm text-muted-foreground">
                          {seatType.name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Ticket Type */}
                  {ticketType && (
                    <div className="flex items-center space-x-4">
                      <Tag className="w-6 h-6 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Ticket Type
                        </p>
                        <p className="font-medium text-lg text-foreground">
                          {ticketType.name}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Price */}
                  <div className="flex items-center space-x-4">
                    <DollarSign className="w-6 h-6 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Price</p>
                      <p className="font-medium text-lg text-foreground">
                        ${price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* QR Code */}
                <div
                  className="min-w-[96px] mt-4 cursor-pointer"
                  onClick={() => setShowQRModal(true)}
                >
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
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div
            ref={buttonRef}
            className="flex flex-col sm:flex-row justify-end sm:space-x-4 space-y-2 sm:space-y-0 pt-8 mt-8 border-t border-border"
          >
            <Button
              onClick={handleDownload}
              className="w-full sm:w-auto px-6 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Download Ticket
            </Button>
          </div>
        </div>
      </Card>
      <AnimatePresence>
        {showQRModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowQRModal(false)}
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
              onClick={(e) => e.stopPropagation()} // ngăn chặn tắt khi click vào bên trong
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
        )}
      </AnimatePresence>
    </div>
  );
}
