import TicketManagementClient from "@/components/admin/ticket-management/TicketManagementClient";
// // Force dynamic rendering to avoid cookies error
// export const dynamic = "force-dynamic";

export default async function TicketManagementPage() {
  return <TicketManagementClient />;
}
