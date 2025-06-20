import React from "react";
import { Calendar, MapPin, Ticket, DollarSign } from "lucide-react";

interface TicketCardDetailsProps {
  ticketId: string;
  showTime: string;
  theater: string;
  seats: string[];
  price: number;
  renderQRCode?: () => React.ReactNode;
}

export const TicketCardDetails: React.FC<TicketCardDetailsProps> = ({ ticketId, showTime, theater, seats, price, renderQRCode }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
    {/* Left Column */}
    <div className="space-y-6">
      {/* Ticket ID */}
      <div className="flex items-center space-x-4">
        <Ticket className="w-6 h-6 text-primary" />
        <div>
          <p className="text-sm text-muted-foreground">Ticket ID</p>
          <p className="font-medium text-lg text-foreground">{ticketId}</p>
        </div>
      </div>
      {/* ShowTime */}
      <div className="flex items-center space-x-4">
        <Calendar className="w-6 h-6 text-primary" />
        <div>
          <p className="text-sm text-muted-foreground">Date & Time</p>
          <p className="font-medium text-lg text-foreground">{showTime}</p>
        </div>
      </div>
      {/* Theater */}
      <div className="flex items-center space-x-4">
        <MapPin className="w-6 h-6 text-primary" />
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
            <Ticket className="w-6 h-6 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Seats</p>
              <p className="font-medium text-lg text-foreground">{seats.join(", ")}</p>
            </div>
          </div>
          {/* Price */}
          <div className="flex items-center space-x-4">
            <DollarSign className="w-6 h-6 text-primary" />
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