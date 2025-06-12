export interface RefundFormProps {
  ticketId: string;
  movieTitle: string;
  showtime: string;
  totalAmount: number;
  onSubmit: (data: {
    ticketId: string;
    reason: string;
    bankAccount: string;
  }) => void;
  onCancel: () => void;
  isLoading?: boolean;
  error?: string;
} 