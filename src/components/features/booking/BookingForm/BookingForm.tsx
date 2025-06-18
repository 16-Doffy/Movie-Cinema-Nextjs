import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BookingFormProps, BookingFormData } from './BookingForm.types';
import { formStyles } from './BookingForm.styles';

const bookingSchema = z.object({
  departureDate: z.string().min(1, 'Departure date is required'),
  returnDate: z.string().optional(),
  fromLocation: z.string().min(1, 'From location is required'),
  toLocation: z.string().min(1, 'To location is required'),
  passengers: z.number().min(1).max(9),
  seatClass: z.enum(['economy', 'business', 'first'])
});

const BookingForm: React.FC<BookingFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
  isRoundTrip = false,
  maxPassengers = 9,
  availableClasses = ['economy', 'business', 'first']
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: initialData
  });

  return (
    <div className={formStyles.container}>
      <form onSubmit={handleSubmit(onSubmit)} className={formStyles.form}>
        <div className={formStyles.row}>
          <div className={formStyles.field}>
            <label className={formStyles.label}>From</label>
            <input
              type="text"
              {...register('fromLocation')}
              className={formStyles.input}
              disabled={isLoading}
            />
            {errors.fromLocation && (
              <p className={formStyles.error}>{errors.fromLocation.message}</p>
            )}
          </div>

          <div className={formStyles.field}>
            <label className={formStyles.label}>To</label>
            <input
              type="text"
              {...register('toLocation')}
              className={formStyles.input}
              disabled={isLoading}
            />
            {errors.toLocation && (
              <p className={formStyles.error}>{errors.toLocation.message}</p>
            )}
          </div>
        </div>

        <div className={formStyles.row}>
          <div className={formStyles.field}>
            <label className={formStyles.label}>Departure Date</label>
            <input
              type="date"
              {...register('departureDate')}
              className={formStyles.input}
              disabled={isLoading}
            />
            {errors.departureDate && (
              <p className={formStyles.error}>{errors.departureDate.message}</p>
            )}
          </div>

          {isRoundTrip && (
            <div className={formStyles.field}>
              <label className={formStyles.label}>Return Date</label>
              <input
                type="date"
                {...register('returnDate')}
                className={formStyles.input}
                disabled={isLoading}
              />
              {errors.returnDate && (
                <p className={formStyles.error}>{errors.returnDate.message}</p>
              )}
            </div>
          )}
        </div>

        <div className={formStyles.row}>
          <div className={formStyles.field}>
            <label className={formStyles.label}>Passengers</label>
            <input
              type="number"
              min="1"
              max={maxPassengers}
              {...register('passengers', { valueAsNumber: true })}
              className={formStyles.input}
              disabled={isLoading}
            />
            {errors.passengers && (
              <p className={formStyles.error}>{errors.passengers.message}</p>
            )}
          </div>

          <div className={formStyles.field}>
            <label className={formStyles.label}>Class</label>
            <select
              {...register('seatClass')}
              className={formStyles.select}
              disabled={isLoading}
            >
              {availableClasses.map((seatClass) => (
                <option key={seatClass} value={seatClass}>
                  {seatClass.charAt(0).toUpperCase() + seatClass.slice(1)}
                </option>
              ))}
            </select>
            {errors.seatClass && (
              <p className={formStyles.error}>{errors.seatClass.message}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          className={`${formStyles.button} ${isLoading ? formStyles.loading : ''}`}
          disabled={isLoading}
        >
          {isLoading ? 'Searching...' : 'Search Flights'}
        </button>
      </form>
    </div>
  );
};

export default BookingForm; 