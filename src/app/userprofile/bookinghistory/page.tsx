import BookingHistoryClient from './BookingHistoryClient';

// Force dynamic rendering to avoid NextRouter error
export const dynamic = 'force-dynamic';

export default function BookingHistoryPage() {
  return <BookingHistoryClient />;
}