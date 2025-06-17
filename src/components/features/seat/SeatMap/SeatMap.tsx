import React from 'react';
import { SeatMapProps, Seat } from './SeatMap.types';
import { seatMapStyles } from './SeatMap.styles';
import Spinner from '@/components/common/Spinner';
import Alert from '@/components/common/Alert';

const SeatMap: React.FC<SeatMapProps> = ({
  seats,
  onSeatSelect,
  selectedSeats,
  isLoading,
  error
}) => {
  if (isLoading) {
    return (
      <div className={seatMapStyles.loading}>
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className={seatMapStyles.error}>
        <Alert type="error" message={error} />
      </div>
    );
  }

  const getSeatClassName = (seat: Seat) => {
    const baseClass = seatMapStyles.seat.base;
    const statusClass = seatMapStyles.seat[seat.status as keyof typeof seatMapStyles.seat];
    const typeClass = seatMapStyles.seat[seat.type as keyof typeof seatMapStyles.seat];
    return `${baseClass} ${statusClass} ${typeClass}`;
  };

  const calculateTotal = () => {
    return selectedSeats.reduce((total, seat) => total + seat.price, 0);
  };

  return (
    <div className={seatMapStyles.container}>
      <div className={seatMapStyles.screen}>Screen</div>
      
      <div className={seatMapStyles.seats}>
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

      <div className={seatMapStyles.legend}>
        <div className={seatMapStyles.legendItem}>
          <div className={`${seatMapStyles.legendColor} ${seatMapStyles.seat.available}`} />
          <span className={seatMapStyles.legendText}>Available</span>
        </div>
        <div className={seatMapStyles.legendItem}>
          <div className={`${seatMapStyles.legendColor} ${seatMapStyles.seat.selected}`} />
          <span className={seatMapStyles.legendText}>Selected</span>
        </div>
        <div className={seatMapStyles.legendItem}>
          <div className={`${seatMapStyles.legendColor} ${seatMapStyles.seat.occupied}`} />
          <span className={seatMapStyles.legendText}>Occupied</span>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <div className={seatMapStyles.summary}>
          <h3 className={seatMapStyles.summaryTitle}>Selected Seats</h3>
          {selectedSeats.map((seat) => (
            <div key={seat.id} className={seatMapStyles.summaryItem}>
              <span>Seat {seat.row}{seat.number} ({seat.type})</span>
              <span>${seat.price}</span>
            </div>
          ))}
          <div className={seatMapStyles.summaryTotal}>
            <span>Total</span>
            <span>${calculateTotal()}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatMap; 