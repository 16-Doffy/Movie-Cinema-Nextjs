export interface BookingFormData {
  departureDate: string;
  returnDate?: string;
  fromLocation: string;
  toLocation: string;
  passengers: number;
  seatClass: 'economy' | 'business' | 'first';
}

export interface BookingFormProps {
  /**
   * Initial form data
   */
  initialData?: Partial<BookingFormData>;
  
  /**
   * Callback when form is submitted
   */
  onSubmit: (data: BookingFormData) => void;
  
  /**
   * Whether the form is in loading state
   */
  isLoading?: boolean;
  
  /**
   * Whether to show return date field
   */
  isRoundTrip?: boolean;
  
  /**
   * Maximum number of passengers allowed
   */
  maxPassengers?: number;
  
  /**
   * Available seat classes
   */
  availableClasses?: Array<'economy' | 'business' | 'first'>;
} 