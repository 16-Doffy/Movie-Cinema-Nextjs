import { fetchTicketsServerSide, getTicketStats } from '@/lib/server/tickets';
import TicketManagementClient from '@/components/admin/ticket-management/TicketManagementClient';

// Force dynamic rendering to avoid cookies error
export const dynamic = 'force-dynamic';

export default async function TicketManagementPage() {
  // Fetch data server-side
  const { tickets, error } = await fetchTicketsServerSide();
  const stats = getTicketStats(tickets);

  return (
    <TicketManagementClient
      initialTickets={tickets}
      initialStats={stats}
      error={error}
    />
  );
}
