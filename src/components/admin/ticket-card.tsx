import { Ticket } from "@/types";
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
  QrCode,
  BarChart3,
  Clock,
  DollarSign,
  Star
} from "lucide-react";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { TICKET_STATUS_COLORS, MEMBERSHIP_COLORS } from "@/constants";

interface TicketCardProps {
  ticket: Ticket;
  onPrint: (ticket: Ticket) => void;
  onView: (ticket: Ticket) => void;
  onEdit: (ticket: Ticket) => void;
  onDelete: (ticketId: string) => void;
  onStatusChange: (ticketId: string, status: Ticket['status']) => void;
}

export function TicketCard({ 
  ticket, 
  onPrint, 
  onView, 
  onEdit, 
  onDelete, 
  onStatusChange 
}: TicketCardProps) {
  const statusColor = TICKET_STATUS_COLORS[ticket.status] || TICKET_STATUS_COLORS['valid'];
  const membershipColor = MEMBERSHIP_COLORS[ticket.membershipType] || MEMBERSHIP_COLORS['basic'];

  const getMembershipIcon = (type: string | undefined) => {
    switch (type) {
      case 'vip': return <Star className="h-3 w-3" />;
      case 'premium': return <Star className="h-3 w-3" />;
      default: return null;
    }
  };

  return (
    <Card className="group relative overflow-hidden bg-gradient-to-br from-card via-card to-card/95 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-1 border border-border/50 hover:border-primary/30">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Status indicator line */}
      <div className={`absolute top-0 left-0 right-0 h-1 ${
        ticket.status === 'valid' ? 'bg-green-500' :
        ticket.status === 'used' ? 'bg-blue-500' :
        ticket.status === 'cancelled' ? 'bg-red-500' :
        'bg-yellow-500'
      }`} />

      <div className="relative p-6 space-y-6">
        {/* Header with enhanced styling */}
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <h3 className="font-bold text-xl text-foreground group-hover:text-primary transition-colors duration-300">
                {typeof ticket.movieTitle === 'string' ? ticket.movieTitle : 
                 typeof ticket.movieTitle === 'object' ? JSON.stringify(ticket.movieTitle) : 'Unknown Movie'}
              </h3>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TicketIcon className="h-4 w-4" />
              <span className="font-mono">
                {typeof ticket.id === 'string' ? ticket.id : 
                 typeof ticket.id === 'object' ? JSON.stringify(ticket.id) : 'Unknown ID'}
              </span>
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <Badge className={`${statusColor} shadow-sm border transition-all duration-300 hover:scale-105`}>
              <div className="flex items-center gap-1">
                <div className={`h-2 w-2 rounded-full ${
                  ticket.status === 'valid' ? 'bg-green-600' :
                  ticket.status === 'used' ? 'bg-blue-600' :
                  ticket.status === 'cancelled' ? 'bg-red-600' :
                  'bg-yellow-600'
                }`} />
                {ticket.status?.toUpperCase() || 'UNKNOWN'}
              </div>
            </Badge>
            <Badge className={`${membershipColor} shadow-sm transition-all duration-300 hover:scale-105`}>
              <div className="flex items-center gap-1">
                {getMembershipIcon(ticket.membershipType)}
                {ticket.membershipType?.toUpperCase() || 'BASIC'}
              </div>
            </Badge>
          </div>
        </div>

        {/* Enhanced Movie & Theater Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
              <div className="p-2 rounded-full bg-primary/10">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Theater</p>
                <p className="text-sm font-semibold text-foreground">
                  {typeof ticket.theaterName === 'string' ? ticket.theaterName : 
                   typeof ticket.theaterName === 'object' ? JSON.stringify(ticket.theaterName) : 'Unknown Theater'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
              <div className="p-2 rounded-full bg-primary/10">
                <Calendar className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Showtime</p>
                <p className="text-sm font-semibold text-foreground">
                  {formatDate(ticket.showtime)}
                </p>
                <p className="text-xs text-muted-foreground">{formatTime(ticket.showtime)}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
              <div className="p-2 rounded-full bg-primary/10">
                <TicketIcon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Seat</p>
                <p className="text-sm font-semibold text-foreground">
                  {typeof ticket.seatNumber === 'string' ? ticket.seatNumber : 
                   typeof ticket.seatNumber === 'object' && ticket.seatNumber ? 
                   `${(ticket.seatNumber as any).row || ''}${(ticket.seatNumber as any).column || ''}` : 'N/A'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
              <div className="p-2 rounded-full bg-primary/10">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Customer</p>
                <p className="text-sm font-semibold text-foreground">
                  {typeof ticket.memberName === 'string' ? ticket.memberName : 
                   typeof ticket.memberName === 'object' ? JSON.stringify(ticket.memberName) : 'Unknown'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-300">
              <div className="p-2 rounded-full bg-primary/10">
                <Mail className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Email</p>
                <p className="text-xs text-foreground truncate">
                  {typeof ticket.memberEmail === 'string' ? ticket.memberEmail : 
                   typeof ticket.memberEmail === 'object' ? JSON.stringify(ticket.memberEmail) : ''}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20">
              <div className="p-2 rounded-full bg-primary/20">
                <DollarSign className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Price</p>
                <p className="text-lg font-bold text-primary">{formatCurrency(ticket.price)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Barcode & QR Code Section */}
        <div className="bg-gradient-to-r from-muted/50 via-muted/30 to-muted/50 rounded-xl p-4 space-y-4 border border-border/50">
          <div className="text-center">
            <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center justify-center gap-2">
              <div className="h-1 w-8 bg-gradient-to-r from-primary to-secondary rounded-full" />
              Ticket Validation
              <div className="h-1 w-8 bg-gradient-to-r from-secondary to-primary rounded-full" />
            </h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-background/50 rounded-lg p-3 border border-border/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-foreground flex items-center gap-1">
                  <BarChart3 className="h-3 w-3" />
                  Barcode
                </span>
              </div>
              <div className="bg-black/90 rounded p-2">
                <div className="flex justify-center space-x-px mb-1">
                  {(ticket.barcode || '').split('').map((digit, index) => (
                    <div
                      key={index}
                      className="bg-white"
                      style={{
                        width: '2px',
                        height: '20px',
                        backgroundColor: parseInt(digit) % 2 === 0 ? 'black' : 'white'
                      }}
                    />
                  ))}
                </div>
                <code className="text-xs text-white font-mono block text-center">
                  {ticket.barcode || 'N/A'}
                </code>
              </div>
            </div>
            
            <div className="bg-background/50 rounded-lg p-3 border border-border/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-foreground flex items-center gap-1">
                  <QrCode className="h-3 w-3" />
                  QR Code
                </span>
              </div>
              <div className="bg-black/90 rounded p-2 flex flex-col items-center">
                <QrCode className="h-12 w-12 text-white mb-1" />
                <code className="text-xs text-white font-mono text-center break-all">
                  {(ticket.qrCode || '').slice(0, 20)}...
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Status Change Buttons */}
        {ticket.status === 'valid' && (
          <div className="flex gap-2 flex-wrap">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onStatusChange(ticket.id, 'used')}
              className="text-xs bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300 transition-all duration-300"
            >
              <div className="h-2 w-2 rounded-full bg-green-500 mr-2" />
              Mark as Used
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onStatusChange(ticket.id, 'cancelled')}
              className="text-xs bg-red-50 border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300 transition-all duration-300"
            >
              <div className="h-2 w-2 rounded-full bg-red-500 mr-2" />
              Cancel Ticket
            </Button>
          </div>
        )}

        {/* Enhanced Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => onPrint(ticket)}
              className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onView(ticket)}
              className="hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all duration-300"
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit(ticket)}
              className="hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-all duration-300"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDelete(ticket.id)}
              className="hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-all duration-300"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Ticket validity indicator */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/30">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>Valid until: {formatDate(ticket.validUntil)}</span>
          </div>
          <div className="flex items-center gap-1">
            <span>Issued: {formatDate(ticket.issuedAt)}</span>
          </div>
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </Card>
  );
} 