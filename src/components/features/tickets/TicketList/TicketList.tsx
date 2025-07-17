import React from 'react';
import { Ticket } from './TicketList.types';
import { ticketListStyles } from './TicketList.styles';
import { TicketsResponse, BackendTicket } from '@/api/modules/tickets';

import Alert from '@/components/ui/Alert';
import Spinner from '@/components/common/Spinner';
import { Button } from '@/components/ui';

interface TicketListProps {
  ticketsResponse?: TicketsResponse;
  tickets?: Ticket[]; // For backward compatibility
  isLoading?: boolean;
  error?: string;
  onCancel?: (ticketId: string) => void;
}

// Transform BackendTicket to Ticket
const transformBackendTicket = (backendTicket: BackendTicket): Ticket => {
  const schedule = backendTicket.schedule || {};
  const movie = (schedule as any).movie || {};
  const seat = backendTicket.seat || {};
  
  return {
    id: backendTicket.id,
    movieTitle: (movie as any).name || "Unknown Movie",
    showtime: (schedule as any).start_movie_time || new Date().toISOString(),
    purchaseDate: new Date().toISOString(), // Backend doesn't provide this
    totalAmount: 0, // Backend doesn't provide this
    status: backendTicket.is_used ? 'used' : 'active',
    seats: [{
      row: (seat as any).seat_row || '',
      number: parseInt((seat as any).seat_column || '0'),
      type: backendTicket.seat_type?.name || 'Standard'
    }]
  };
};

const TicketList: React.FC<TicketListProps> = ({
  ticketsResponse,
  tickets: legacyTickets = [],
  onCancel,
  isLoading = false,
  error = ''
}) => {
  // Transform backend tickets to frontend tickets
  const transformedTickets = ticketsResponse?.data 
    ? ticketsResponse.data.map(transformBackendTicket)
    : legacyTickets;

  if (isLoading) {
    return (
      <div className={ticketListStyles.loading}>
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className={ticketListStyles.error}>
        <Alert variant="error" message={error} />
      </div>
    );
  }

  if (!transformedTickets.length) {
    return (
      <div className={ticketListStyles.empty}>
        <p>No tickets found</p>
      </div>
    );
  }

  return (
    <div className={ticketListStyles.container}>
      {transformedTickets.map((ticket) => (
        <div key={ticket.id} className={ticketListStyles.ticket}>
          <div className={ticketListStyles.header}>
            <h3 className={ticketListStyles.title}>{ticket.movieTitle}</h3>
          </div>
          <div className={ticketListStyles.content}>
            <div className={ticketListStyles.info}>
              <div className={ticketListStyles.infoItem}>
                <span className={ticketListStyles.label}>Showtime</span>
                <span className={ticketListStyles.value}>{ticket.showtime}</span>
              </div>
              <div className={ticketListStyles.infoItem}>
                <span className={ticketListStyles.label}>Purchase Date</span>
                <span className={ticketListStyles.value}>{ticket.purchaseDate}</span>
              </div>
              <div className={ticketListStyles.infoItem}>
                <span className={ticketListStyles.label}>Total Amount</span>
                <span className={ticketListStyles.value}>${ticket.totalAmount}</span>
              </div>
            </div>
            <div className={ticketListStyles.seats}>
              <div className={ticketListStyles.seatList}>
                {ticket.seats.map((seat, index) => (
                  <span key={index} className={ticketListStyles.seat}>
                    {seat.row}{seat.number} ({seat.type})
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className={ticketListStyles.footer}>
            <span className={ticketListStyles.status[ticket.status]}>
              {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
            </span>
            <div className={ticketListStyles.actions}>
              {ticket.status === 'active' && onCancel && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onCancel(ticket.id)}
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TicketList;