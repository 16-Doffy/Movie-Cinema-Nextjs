import { fetchTicketsServerSide, getTicketStats } from "@/lib/server/tickets";
import TicketManagementClient from "@/components/admin/ticket-management/TicketManagementClient";
// import { cookies } from "next/headers";
// Force dynamic rendering to avoid cookies error
export const dynamic = "force-dynamic";

export default async function TicketManagementPage() {
  // Fetch data server-side
  const { tickets, error, stats } = await fetchTicketsServerSide();
  
  // Use server-side stats if available, otherwise calculate from tickets
  const finalStats = stats || getTicketStats(tickets);
  // const cookieStore = await cookies();
  // const accessToken = cookieStore.get("accessToken")?.value;
  // console.log("Access Token:", accessToken);
  return (
    <TicketManagementClient
      initialTickets={tickets}
      initialStats={finalStats}
      error={error}
    />
  );
}
