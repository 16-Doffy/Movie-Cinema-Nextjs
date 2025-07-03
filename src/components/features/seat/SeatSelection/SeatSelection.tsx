import React from 'react';
import { SeatSelectionProps, Seat } from './SeatSelection.types';
import { seatSelectionStyles } from './SeatSelection.styles';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';

const SeatSelection: React.FC<SeatSelectionProps> = ({
  seats,
  onSeatSelect,
  selectedSeats,
  isLoading,
  error
}) => {
  const getSeatClassName = (seat: Seat) => {
    const baseClass = seatSelectionStyles.seat.base;
    const statusClass = seatSelectionStyles.seat[seat.status];
    const typeClass = seatSelectionStyles.seat[seat.type];
    return `${baseClass} ${statusClass} ${typeClass}`;
  };

  const calculateTotal = () => {
    return selectedSeats.reduce((total, seat) => total + seat.price, 0);
  };

  if (isLoading) {
    return (
      <div className={seatSelectionStyles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={seatSelectionStyles.error}>
        <Alert variant="error" message={error} />
      </div>
    );
  }

  return (
    <div className={seatSelectionStyles.container}>
      <div className={seatSelectionStyles.screen}>Screen</div>
      
      <div className={seatSelectionStyles.seats}>
        {seats.map((seat) => (
          <div
            key={seat.id}
            className={getSeatClassName(seat)}
            onClick={() => seat.status === 'available' && onSeatSelect(seat)}
          >
            {seat.number}
          </div>
        ))}
      </div>

      <div className={seatSelectionStyles.legend}>
        <div className={seatSelectionStyles.legendItem}>
          <div className={`${seatSelectionStyles.legendColor} ${seatSelectionStyles.seat.available}`} />
          <span className={seatSelectionStyles.legendText}>Available</span>
        </div>
        <div className={seatSelectionStyles.legendItem}>
          <div className={`${seatSelectionStyles.legendColor} ${seatSelectionStyles.seat.selected}`} />
          <span className={seatSelectionStyles.legendText}>Selected</span>
        </div>
        <div className={seatSelectionStyles.legendItem}>
          <div className={`${seatSelectionStyles.legendColor} ${seatSelectionStyles.seat.occupied}`} />
          <span className={seatSelectionStyles.legendText}>Occupied</span>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <div className={seatSelectionStyles.summary}>
          <h3 className={seatSelectionStyles.summaryTitle}>Selected Seats</h3>
          {selectedSeats.map((seat) => (
            <div key={seat.id} className={seatSelectionStyles.summaryItem}>
              <span>Seat {seat.row}{seat.number} ({seat.type})</span>
              <span>${seat.price}</span>
            </div>
          ))}
          <div className={seatSelectionStyles.summaryTotal}>
            <span>Total</span>
            <span>${calculateTotal()}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatSelection; 