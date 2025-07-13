import { Ticket } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  MapPin,
  User,
  Mail,
  Ticket as TicketIcon,
  Printer,
  Eye,
  Edit,
  Trash2,
  BarChart3,
  Clock,
  DollarSign,
  Star,
  Tag,
  Armchair,
  CheckCircle,
} from "lucide-react";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import {
  TICKET_STATUS_COLORS,
  SEAT_TYPE_COLORS,
  TICKET_TYPE_COLORS,
} from "@/constants";

interface TicketCardProps {
  ticket: Ticket;
  onPrint: (ticket: Ticket) => void;
  onStatusChange?: (ticketId: string, status: Ticket["status"]) => void;
}

export function TicketCard({
  ticket,
  onPrint,
  onStatusChange,
}: TicketCardProps) {
  const statusColor =
    TICKET_STATUS_COLORS[ticket.status] || TICKET_STATUS_COLORS["valid"];

  return (
    <Card className="group relative overflow-hidden bg-gradient-to-br from-card via-card to-card/95 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-1 border border-border/50 hover:border-primary/30">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Status indicator line */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${
          ticket.status === "valid"
            ? "bg-green-500"
            : ticket.status === "used"
            ? "bg-blue-500"
            : "bg-gray-500"
        }`}
      />

      <div className="relative p-6 space-y-6">
        {/* Header with enhanced styling */}
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <h3 className="font-bold text-xl text-foreground group-hover:text-primary transition-colors duration-300">
                {typeof ticket.movieTitle === "string"
                  ? ticket.movieTitle
                  : typeof ticket.movieTitle === "object"
                  ? JSON.stringify(ticket.movieTitle)
                  : "Unknown Movie"}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TicketIcon className="h-4 w-4" />
              <span className="font-mono">
                {typeof ticket.id === "string"
                  ? ticket.id
                  : typeof ticket.id === "object"
                  ? JSON.stringify(ticket.id)
                  : "Unknown ID"}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Badge
              className={`${statusColor} shadow-sm border transition-all duration-300 hover:scale-105`}
            >
              <div className="flex items-center gap-1">
                <div
                  className={`h-2 w-2 rounded-full ${
                    ticket.status === "valid"
                      ? "bg-green-600"
                      : ticket.status === "used"
                      ? "bg-blue-600"
                      : "bg-gray-600"
                  }`}
                />
                {String(ticket.status || "UNKNOWN").toUpperCase()}
              </div>
            </Badge>
          </div>
        </div>

        {/* Enhanced Movie & Theater Info */}
        <div className="grid grid-cols-1 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
              <div className="p-2 rounded-full bg-primary/10">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">
                  Theater
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {typeof ticket.theaterName === "string"
                    ? ticket.theaterName
                    : typeof ticket.theaterName === "object"
                    ? JSON.stringify(ticket.theaterName)
                    : "Unknown Theater"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
              <div className="p-2 rounded-full bg-primary/10">
                <Calendar className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">
                  Showtime
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {formatDate(ticket.showtime)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatTime(ticket.showtime)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
              <div className="p-2 rounded-full bg-primary/10">
                <TicketIcon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">
                  Seat
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {typeof ticket.seatNumber === "string"
                    ? ticket.seatNumber
                    : typeof ticket.seatNumber === "object" && ticket.seatNumber
                    ? `${(ticket.seatNumber as any).row || ""}${
                        (ticket.seatNumber as any).column || ""
                      }`
                    : "N/A"}
                </p>
                {ticket.seatType && (
                  <Badge
                    className={`text-xs mt-1 ${
                      SEAT_TYPE_COLORS[
                        ticket.seatType.name as keyof typeof SEAT_TYPE_COLORS
                      ] || SEAT_TYPE_COLORS.default
                    }`}
                  >
                    <Armchair className="h-3 w-3 mr-1" />
                    {ticket.seatType.name}
                  </Badge>
                )}
              </div>
            </div>

            {/* Ticket Type */}
            {ticket.ticketType && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
                <div className="p-2 rounded-full bg-primary/10">
                  <Tag className="h-4 w-4 text-primary" />
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">
                    Ticket Type
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      className={`text-xs ${
                        TICKET_TYPE_COLORS[
                          ticket.ticketType
                            .name as keyof typeof TICKET_TYPE_COLORS
                        ] || TICKET_TYPE_COLORS.default
                      }`}
                    >
                      <Tag className="h-3 w-3 mr-1" />
                      {ticket.ticketType.name}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => onPrint(ticket)}
              aria-label={`Print ticket ${ticket.id}`}
              className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </div>
        </div>
      </div>
      {/* Ticket validity indicator */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/30  ml-3 mb-3">
        <div className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          <span>
            Valid until: {formatDate(ticket.validUntil)}{" "}
            {formatTime(ticket.validUntil)}
          </span>
        </div>
        {/* <div className="flex items-center gap-1"></div> */}
      </div>
      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </Card>
  );
}
