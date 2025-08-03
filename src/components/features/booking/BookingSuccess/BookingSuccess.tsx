import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { CheckCircle2, Ticket, Home } from 'lucide-react';
import { BookingSuccessProps } from './BookingSuccess.types';
import { bookingSuccessStyles } from './BookingSuccess.styles';

interface BookingSuccessPropsWithOrderId extends BookingSuccessProps {
  orderIdFromUrl?: string | null;
}

const BookingSuccess: React.FC<BookingSuccessPropsWithOrderId> = ({ ticket, backHref = '/', homeHref = '/', orderIdFromUrl }) => {
  return (
    <div className={bookingSuccessStyles.container}>
      {/* Success Header */}
      <div className={bookingSuccessStyles.header}>
        <div className={bookingSuccessStyles.icon}>
          <CheckCircle2 className="h-8 w-8 md:h-10 md:w-10 text-primary" />
        </div>
        <h1 className={bookingSuccessStyles.title}>
          Booking Confirmed!
        </h1>
        <p className={bookingSuccessStyles.subtitle}>
          Your movie tickets have been successfully booked
        </p>
      </div>

      {/* Success Card */}
      <Card className={bookingSuccessStyles.card}>
        <CardHeader className={bookingSuccessStyles.cardHeader}>
          <CardTitle className={bookingSuccessStyles.cardTitle}>
            Thank You!
          </CardTitle>
          <CardDescription className={bookingSuccessStyles.cardDescription}>
            Your booking details have been sent to your email
          </CardDescription>
        </CardHeader>

        <CardContent className={bookingSuccessStyles.cardContent}>
          <div className={bookingSuccessStyles.infoBox}>
            <Ticket className="h-8 w-8 md:h-12 md:w-12 mx-auto mb-4 text-primary" />
            {ticket ? (
              <div className="space-y-2 mb-4">
                <div className={bookingSuccessStyles.movieName}>{ticket.movieName}</div>
                <div className={bookingSuccessStyles.infoText}>{ticket.showTime} - {ticket.theater}</div>
                <div className={bookingSuccessStyles.infoText}>Seats: {ticket.seats.join(", ")}</div>
                <div className={bookingSuccessStyles.price}>Price: {ticket.price.toLocaleString()} VND</div>
              </div>
            ) : null}
            <p className={bookingSuccessStyles.infoText + " mb-4"}>
              Please show your booking confirmation at the cinema counter
            </p>
            <p className="text-xs md:text-sm text-muted-foreground">
              A confirmation email has been sent to your registered email address
            </p>
          </div>

          <div className="flex flex-col space-y-3">
            <Button
              asChild
              className={bookingSuccessStyles.button}
            >
              <Link href={homeHref}>
                <Home className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                Return to Home
              </Link>
            </Button>
            {ticket && (
              <Button
                asChild
                variant="outline"
                className={bookingSuccessStyles.outlineButton}
              >
                <Link href={`/tickets/${orderIdFromUrl || ticket.ticketId}`}>
                  View Ticket Details
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BookingSuccess; 