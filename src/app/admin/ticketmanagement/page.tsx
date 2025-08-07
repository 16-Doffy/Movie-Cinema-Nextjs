import TicketManagementClient from "@/components/admin/ticket-management/TicketManagementClient";
import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Ticket Management | Admin",
  description: "Manage tickets",
};
export default async function TicketManagementPage() {
  return <TicketManagementClient />;
}
