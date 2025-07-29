import { Ticket } from "@/api/types";
import { formatDate, formatTime } from "@/lib/utils";
import {
  Calendar,
  MapPin,
  Ticket as TicketIcon,
  Film,
  Sparkles,
  Clock,
  Users,
} from "lucide-react";

interface PrintTicketProps {
  ticket: Ticket;
}

export function PrintTicket({ ticket }: PrintTicketProps) {
  return (
    <div className="bg-background text-foreground max-w-sm mx-auto print:shadow-none shadow-2xl border border-border rounded-2xl overflow-hidden relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-20"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-5"></div>

      {/* Ticket Header with Cinema Theme */}
      <div className="bg-gradient-to-r from-primary via-primary/90 to-primary text-primary-foreground p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
        <div className="absolute top-2 right-2 opacity-20">
          <Film className="h-8 w-8" />
        </div>
        <div className="absolute bottom-2 left-2 opacity-15">
          <Sparkles className="h-6 w-6" />
        </div>

        <div className="relative text-center space-y-2">
          <div className="flex items-center justify-center mb-2">
            <div className="glass-effect-strong p-2 rounded-xl">
              <Film className="h-6 w-6 text-white" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-white">TixCiné</h1>
          <p className="text-primary-foreground/80 text-xs font-medium">
            Premium Cinema Experience
          </p>
          <div className="flex items-center justify-center gap-1">
            <div className="h-0.5 w-8 bg-white/30 rounded-full"></div>
            <div className="h-0.5 w-4 bg-white/60 rounded-full"></div>
            <div className="h-0.5 w-8 bg-white/30 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Movie Information */}
      <div className="p-4 space-y-4 relative">
        <div className="text-center border-b border-border pb-3">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-foreground">
              {ticket.movieTitle || "Unknown Movie"}
            </h2>
            <div className="inline-flex items-center gap-2 glass-effect px-3 py-1 rounded-full border border-border/50">
              <TicketIcon className="h-3 w-3 text-primary" />
              <span className="text-xs font-mono text-muted-foreground">
                {ticket.id}
              </span>
            </div>
          </div>
        </div>

        {/* Enhanced Movie Details Grid */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="space-y-3">
            <div className="glass-effect rounded-lg p-3 border border-border/50 hover-lift">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/20 rounded-md">
                  <Calendar className="h-3 w-3 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Date
                  </p>
                  <p className="font-semibold text-foreground text-xs">
                    {formatDate(ticket.showtime)}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-effect rounded-lg p-3 border border-border/50 hover-lift">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/20 rounded-md">
                  <MapPin className="h-3 w-3 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Theater
                  </p>
                  <p className="font-semibold text-foreground text-xs">
                    {ticket.theaterName || "Unknown Theater"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="glass-effect rounded-lg p-3 border border-border/50 hover-lift">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/20 rounded-md">
                  <Users className="h-3 w-3 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Seat
                  </p>
                  <p className="font-semibold text-foreground text-xs">
                    {ticket.seatNumber || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-effect rounded-lg p-3 border border-border/50 hover-lift">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/20 rounded-md">
                  <Clock className="h-3 w-3 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Time
                  </p>
                  <p className="font-semibold text-foreground text-xs">
                    {formatTime(ticket.showtime)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Seat Type and Ticket Type Information */}
        {(ticket.seatType || ticket.ticketType) && (
          <div className="grid grid-cols-2 gap-3">
            {ticket.seatType && (
              <div className="glass-effect rounded-lg p-3 border border-border/50">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground font-medium mb-1">
                    Seat Type
                  </p>
                  <div className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">
                    <span className="text-xs font-semibold">
                      {ticket.seatType.name}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {ticket.ticketType && (
              <div className="glass-effect rounded-lg p-3 border border-border/50">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground font-medium mb-1">
                    Ticket Type
                  </p>
                  <div className="inline-flex items-center gap-1 bg-secondary/10 text-foreground px-2 py-0.5 rounded-full border border-border">
                    <span className="text-xs font-semibold">
                      {ticket.ticketType.name}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ticket Status Section */}
      <div className="px-4 py-2 bg-card/50 border-t border-border relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5"></div>
        <div className="relative text-center">
          <div className="inline-flex items-center gap-2 glass-effect px-3 py-2 rounded-lg border border-border/50">
            <h4 className="font-bold text-foreground flex items-center justify-center gap-2 text-xs">
              <div className="h-0.5 w-6 bg-gradient-to-r from-primary to-secondary rounded-full"></div>
              Ticket Reference
              <div className="h-0.5 w-6 bg-gradient-to-r from-secondary to-primary rounded-full"></div>
            </h4>
          </div>
        </div>
      </div>

      {/* Enhanced Footer */}
      <div className="bg-gradient-to-r from-card via-card/90 to-card text-foreground p-4 border-t border-border relative">
        <div className="absolute inset-0 bg-cinema-pattern opacity-5"></div>
        <div className="relative text-center space-y-3">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="glass-effect rounded-md p-2 border border-border/30">
              <p className="text-muted-foreground text-xs">Valid Until</p>
              <p className="font-semibold text-foreground text-xs">
                {formatDate(ticket.validUntil)}
              </p>
              <p className="text-muted-foreground text-xs">
                {formatTime(ticket.validUntil)}
              </p>
            </div>
            <div className="glass-effect rounded-md p-2 border border-border/30">
              <p className="text-muted-foreground text-xs">Issued</p>
              <p className="font-semibold text-foreground text-xs">
                {ticket.issuedAt ? formatDate(ticket.issuedAt) : "N/A"}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-2 space-y-1">
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              <Sparkles className="h-2 w-2 text-primary" />
              Please arrive 15 minutes before showtime
            </p>
            <p className="text-xs text-muted-foreground">
              This ticket is non-transferable and non-refundable
            </p>
            <p className="text-xs text-muted-foreground">
              Present this ticket at the entrance for validation
            </p>
          </div>

          <div className="flex items-center justify-center gap-1 pt-2">
            <div className="h-0.5 w-3 bg-primary/30 rounded-full"></div>
            <div className="h-0.5 w-6 bg-primary/60 rounded-full"></div>
            <div className="h-0.5 w-3 bg-primary/30 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style jsx>{`
        @media print {
          .print:shadow-none {
            box-shadow: none !important;
          }
          body {
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
          * {
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
}
