import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Ticket, DollarSign } from "lucide-react";

interface TicketInformationProps {
  ticketId: string;
  movieName: string;
  showTime: string;
  theater: string;
  seats: string[];
  price: number;
}

export function TicketInformation({
  ticketId,
  movieName,
  showTime,
  theater,
  seats,
  price
}: TicketInformationProps) {

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in-up">
      <Card className="overflow-hidden bg-card border-border">
        {/* Header Section with Movie Name */}
        <div className="relative p-8 bg-gradient-to-r from-primary/20 to-accent/20 border-b border-border">
          <div className="absolute inset-0 bg-bubble-pattern-subtle opacity-[0.03] animate-bubble-shift pointer-events-none" />
          <div className="relative flex justify-between items-start">
            <div className="space-y-2">
              <h2 className="text-4xl font-bold tracking-tight text-foreground">{movieName}</h2>
            </div>
          </div>
        </div>

        {/* Ticket Details Section */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Calendar className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Date & Time</p>
                  <p className="font-medium text-lg text-foreground">{showTime}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <MapPin className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Theater</p>
                  <p className="font-medium text-lg text-foreground">{theater}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Ticket className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Seats</p>
                  <p className="font-medium text-lg text-foreground">{seats.join(", ")}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <DollarSign className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="font-medium text-lg text-foreground">${price.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-8 mt-8 border-t border-border">
            <Button variant="outline" className="px-6 hover:bg-muted">
              Download Ticket
            </Button>
            <Button className="px-6 bg-primary hover:bg-primary/90 text-primary-foreground">
              Print Ticket
            </Button>
          </div>
        </div>

        {/* Barcode ở cuối vé */}
        <div className="w-full bg-gradient-to-r from-primary/20 to-accent/20 flex justify-center items-center py-4 border-t border-border">
          <svg width="90%" height="48" viewBox={`0 0 ${ticketId.length*8} 48`} style={{display:'block'}}>
            {ticketId.split('').map((char, i) => {
              const ascii = char.charCodeAt(0);
              const barWidth = 1 + (ascii % 4); // 2-5px
              const barSpace = 2 + (ascii % 3); // 2-4px
              return (
                <rect key={i} x={i*(barWidth+barSpace)} y="0" width={barWidth} height="48" fill="#e5e7eb" />
              );
            })}
          </svg>
        </div>
      </Card>
    </div>
  );
} 