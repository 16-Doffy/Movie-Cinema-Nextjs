import React from 'react';
import { BookingConfirmationProps, BookingDetails } from './BookingConfirmation.types';
import { bookingConfirmationStyles } from './BookingConfirmation.styles';
import { Button } from '@/components/ui';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';
import { PrinterIcon, XMarkIcon } from '@heroicons/react/24/outline';

const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
  booking,
  onPrint,
  onCancel,
  isLoading,
  error
}) => {
  if (isLoading) {
    return (
      <div className={bookingConfirmationStyles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={bookingConfirmationStyles.error}>
        <Alert variant="error" message={error} />
      </div>
    );
  }

  return (    
    <div className={bookingConfirmationStyles.container}>
      <div className={bookingConfirmationStyles.header}>
        <h1 className={bookingConfirmationStyles.title}>Booking Confirmed!</h1>
        <p className={bookingConfirmationStyles.subtitle}>
          Your booking has been successfully processed
        </p>
      </div>

      <div className={bookingConfirmationStyles.content}>
        <div className={bookingConfirmationStyles.section}>
          <h2 className={bookingConfirmationStyles.sectionTitle}>Booking Details</h2>
          <div className={bookingConfirmationStyles.info}>
            <div className={bookingConfirmationStyles.infoItem}>
              <span className={bookingConfirmationStyles.label}>Booking ID</span>
              <span className={bookingConfirmationStyles.value}>{booking.bookingId}</span>
            </div>
            <div className={bookingConfirmationStyles.infoItem}>
              <span className={bookingConfirmationStyles.label}>Movie</span>
              <span className={bookingConfirmationStyles.value}>{booking.movieTitle}</span>
            </div>
            <div className={bookingConfirmationStyles.infoItem}>
              <span className={bookingConfirmationStyles.label}>Showtime</span>
              <span className={bookingConfirmationStyles.value}>{booking.showtime}</span>
            </div>
            <div className={bookingConfirmationStyles.infoItem}>
              <span className={bookingConfirmationStyles.label}>Purchase Date</span>
              <span className={bookingConfirmationStyles.value}>{booking.purchaseDate}</span>
            </div>
          </div>
        </div>

        <div className={bookingConfirmationStyles.section}>
          <h2 className={bookingConfirmationStyles.sectionTitle}>Seats</h2>
          <div className={bookingConfirmationStyles.seats}>
            <div className={bookingConfirmationStyles.seatList}>
              {booking.seats.map((seat, index) => (
                <span key={index} className={bookingConfirmationStyles.seat}>
                  {seat.row}{seat.number} ({seat.type})
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className={bookingConfirmationStyles.section}>
          <h2 className={bookingConfirmationStyles.sectionTitle}>Payment</h2>
          <div className={bookingConfirmationStyles.info}>
            <div className={bookingConfirmationStyles.infoItem}>
              <span className={bookingConfirmationStyles.label}>Total Amount</span>
              <span className={bookingConfirmationStyles.value}>
                ${booking.totalAmount.toFixed(2)}
              </span>
            </div>
            <div className={bookingConfirmationStyles.infoItem}>
              <span className={bookingConfirmationStyles.label}>Status</span>
              <span className={bookingConfirmationStyles.status[booking.status]}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </span>
            </div>
          </div>
        </div>

        <div className={bookingConfirmationStyles.qrCode}>
          {/* QR Code image would be rendered here */}
          <div className={bookingConfirmationStyles.qrCodeImage} />
        </div>

        <p className={bookingConfirmationStyles.ticketInfo}>
          Please show this QR code at the cinema entrance
        </p>

        <div className={bookingConfirmationStyles.actions}>
          <Button
            variant="outline"
            onClick={onPrint}
            className={bookingConfirmationStyles.printButton}
          >
            <PrinterIcon className="h-5 w-5 mr-2" />
            Print
          </Button>
          <Button
            variant="destructive"
            onClick={onCancel}
            className={bookingConfirmationStyles.cancelButton}
          >
            <XMarkIcon className="h-5 w-5 mr-2" />
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation; 