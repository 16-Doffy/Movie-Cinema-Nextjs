import React from 'react';
import { BookingConfirmationProps, BookingDetails } from './BookingConfirmation.types';
import { bookingConfirmationStyles } from './BookingConfirmation.styles';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';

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
          <h2 className={bookingConfirmationStyles.sectionTitle + ' ' + bookingConfirmationStyles.sectionTitleDetails}>Booking Details</h2>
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
          <h2 className={bookingConfirmationStyles.sectionTitle + ' ' + bookingConfirmationStyles.sectionTitleSeats}>Seats</h2>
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

        <div className={bookingConfirmationStyles.section + ' mb-0'}>
          <h2 className={bookingConfirmationStyles.sectionTitle + ' ' + bookingConfirmationStyles.sectionTitlePayment}>Payment</h2>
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
      </div>
    </div>
  );
};

export default BookingConfirmation; 