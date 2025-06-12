import React from 'react';
import { TicketListProps, Ticket } from './TicketList.types';
import { ticketListStyles } from './TicketList.styles';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';

const TicketList: React.FC<TicketListProps> = ({
  tickets,
  onCancel,
  onRefund,
  isLoading,
  error
}) => {
  if (isLoading) {
    return (
      <div className={ticketListStyles.loading}>
        <Spinner size="lg" />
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

  if (!tickets.length) {
    return (
      <div className={ticketListStyles.empty}>
        <p>No tickets found</p>
      </div>
    );
  }

  return (
    <div className={ticketListStyles.container}>
      {tickets.map((ticket) => (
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
              {ticket.status === 'active' && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => onCancel(ticket.id)}
                >
                  Cancel
                </Button>
              )}
              {ticket.status === 'active' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onRefund(ticket.id)}
                >
                  Request Refund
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