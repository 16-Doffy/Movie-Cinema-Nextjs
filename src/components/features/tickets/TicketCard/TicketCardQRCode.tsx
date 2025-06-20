import React from "react";
import { QRCodeSVG } from "qrcode.react";

interface TicketCardQRCodeProps {
  ticketId: string;
  onShowModal: () => void;
}

export const TicketCardQRCode: React.FC<TicketCardQRCodeProps> = ({ ticketId, onShowModal }) => (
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