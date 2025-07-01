import { Ticket } from "@/types";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import {
  QrCode,
  BarChart3,
  Calendar,
  MapPin,
  User,
  Ticket as TicketIcon,
  Star,
  Film,
  Sparkles,
  Play,
} from "lucide-react";

interface PrintTicketProps {
  ticket: Ticket;
}

export function PrintTicket({ ticket }: PrintTicketProps) {
  return (
    <div className="bg-background text-foreground max-w-md mx-auto print:shadow-none shadow-2xl border border-border rounded-3xl overflow-hidden relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-cinema-pattern opacity-20"></div>
      <div className="absolute inset-0 bg-constellation-pattern opacity-5"></div>

      {/* Ticket Header with Cinema Theme */}
      <div className="bg-gradient-to-r from-primary via-primary/90 to-primary text-primary-foreground p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
        <div className="absolute top-4 right-4 opacity-20">
          <Film className="h-16 w-16" />
        </div>
        <div className="absolute bottom-4 left-4 opacity-15">
          <Sparkles className="h-12 w-12" />
        </div>

        <div className="relative text-center space-y-4">
          <div className="flex items-center justify-center mb-4">
            <div className="glass-effect-strong p-4 rounded-2xl">
              <Film className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">TixCiné</h1>
          <p className="text-primary-foreground/80 text-sm font-medium">
            Premium Cinema Experience
          </p>
          <div className="flex items-center justify-center gap-2">
            <div className="h-1 w-12 bg-white/30 rounded-full"></div>
            <div className="h-1 w-6 bg-white/60 rounded-full"></div>
            <div className="h-1 w-12 bg-white/30 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Movie Information */}
      <div className="p-6 space-y-6 relative">
        <div className="text-center border-b border-border pb-6">
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">
              {ticket.movieTitle}
            </h2>
            <div className="inline-flex items-center gap-2 glass-effect px-4 py-2 rounded-full border border-border/50">
              <TicketIcon className="h-4 w-4 text-primary" />
              <span className="text-sm font-mono text-muted-foreground">
                {ticket.id}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-4">
            <div className="glass-effect rounded-xl p-4 border border-border/50 hover-lift">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <Calendar className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Date
                  </p>
                  <p className="font-semibold text-foreground">
                    {formatDate(ticket.showtime)}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-effect rounded-xl p-4 border border-border/50 hover-lift">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Theater
                  </p>
                  <p className="font-semibold text-foreground text-xs">
                    {ticket.theaterName}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="glass-effect rounded-xl p-4 border border-border/50 hover-lift">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <TicketIcon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Seat
                  </p>
                  <p className="font-semibold text-foreground">
                    {ticket.seatNumber}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-effect rounded-xl p-4 border border-border/50 hover-lift">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <Play className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Time
                  </p>
                  <p className="font-semibold text-foreground">
                    {formatTime(ticket.showtime)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Information */}
      <div className="px-6 py-4 bg-card/50 border-t border-border relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5"></div>
        <div className="relative">
          <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            Customer Details
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">
                <span className="font-semibold">Name:</span>
              </p>
              <p className="font-medium text-foreground">{ticket.memberName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">
                <span className="font-semibold">Email:</span>
              </p>
              <p className="font-medium text-foreground text-xs">
                {ticket.memberEmail}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">
                <span className="font-semibold">Membership:</span>
              </p>
              <div className="flex items-center gap-1">
                {ticket.membershipType === "vip" && (
                  <Star className="h-3 w-3 text-primary" />
                )}
                <span
                  className={`font-medium text-xs px-3 py-1 rounded-full border ${
                    ticket.membershipType === "vip"
                      ? "bg-primary/20 text-primary border-primary/30"
                      : ticket.membershipType === "premium"
                      ? "bg-secondary/20 text-foreground border-border"
                      : "bg-muted/20 text-muted-foreground border-border"
                  }`}
                >
                  {ticket.membershipType.toUpperCase()}
                </span>
              </div>
            </div>
            <div>
              <p className="text-muted-foreground">
                <span className="font-semibold">Price:</span>
              </p>
              <p className="font-bold text-lg text-primary">
                {formatCurrency(ticket.price)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Barcode Section */}
      <div className="p-6 bg-card border-t border-border relative">
        <div className="absolute inset-0 bg-gradient-to-br from-muted/20 to-transparent"></div>
        <div className="relative text-center space-y-4">
          <h4 className="font-bold text-foreground flex items-center justify-center gap-2">
            <div className="h-1 w-8 bg-gradient-to-r from-primary to-secondary rounded-full"></div>
            {/* <Sparkles className="h-4 w-4 text-primary" />
            Ticket Validation
            <Sparkles className="h-4 w-4 text-primary" /> */}
            <div className="h-1 w-8 bg-gradient-to-r from-secondary to-primary rounded-full"></div>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-foreground">
                <BarChart3 className="h-4 w-4 text-primary" />
                Barcode
              </div>
              {/* Enhanced Barcode representation */}
              <div className="glass-effect-strong rounded-xl p-4 border border-border/50 shadow-lg">
                <div className="flex justify-center space-x-px mb-3">
                  {ticket.barcode.split("").map((digit, index) => (
                    <div
                      key={index}
                      className="bg-foreground"
                      style={{
                        width: "3px",
                        height: "50px",
                        backgroundColor:
                          parseInt(digit) % 2 === 0
                            ? "var(--foreground)"
                            : "var(--background)",
                      }}
                    />
                  ))}
                </div>
                <div className="text-center">
                  <code className="text-muted-foreground font-mono text-sm glass-effect px-3 py-1 rounded border border-border/30">
                    {ticket.barcode}
                  </code>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-foreground">
                <QrCode className="h-4 w-4 text-primary" />
                QR Code
              </div>
              {/* Enhanced QR Code placeholder */}
              <div className="glass-effect-strong rounded-xl p-4 border border-border/50 shadow-lg">
                <div className="w-20 h-20 mx-auto bg-card rounded-lg flex items-center justify-center mb-2 border border-border/30">
                  <QrCode className="h-16 w-16 text-foreground" />
                </div>
                <div className="text-center">
                  <code className="text-muted-foreground font-mono text-xs glass-effect px-2 py-1 rounded border border-border/30 break-all">
                    {ticket.qrCode.slice(0, 24)}...
                  </code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Footer */}
      <div className="bg-gradient-to-r from-card via-card/90 to-card text-foreground p-6 border-t border-border relative">
        <div className="absolute inset-0 bg-cinema-pattern opacity-5"></div>
        <div className="relative text-center space-y-4">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="glass-effect rounded-lg p-3 border border-border/30">
              <p className="text-muted-foreground">Valid Until</p>
              <p className="font-semibold text-foreground">
                {formatDate(ticket.validUntil)}
              </p>
              <p className="text-muted-foreground">
                {formatTime(ticket.validUntil)}
              </p>
            </div>
            <div className="glass-effect rounded-lg p-3 border border-border/30">
              <p className="text-muted-foreground">Issued</p>
              <p className="font-semibold text-foreground">
                {formatDate(ticket.issuedAt)}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-4 space-y-2">
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              <Sparkles className="h-3 w-3 text-primary" />
              Please arrive 15 minutes before showtime
            </p>
            <p className="text-xs text-muted-foreground">
              This ticket is non-transferable and non-refundable
            </p>
            <p className="text-xs text-muted-foreground">
              Present this ticket at the entrance for validation
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 pt-3">
            <div className="h-1 w-4 bg-primary/30 rounded-full"></div>
            <div className="h-1 w-8 bg-primary/60 rounded-full"></div>
            <div className="h-1 w-4 bg-primary/30 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style jsx>{`
        @media print {
          .print\\:shadow-none {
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
