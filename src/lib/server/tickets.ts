import { Ticket } from "@/api/types";
import { ticketsApi, BackendTicket } from "@/api/modules/tickets";

// Transform BackendTicket to Ticket
const transformBackendTicket = (backendTicket: BackendTicket): Ticket => {
  const schedule = backendTicket.schedule || {};
  const movie = (schedule as any).movie || {};
  const seat = backendTicket.seat || {};

  return {
    id: backendTicket.id,
    movieTitle: (movie as any).name || "Unknown Movie",
    theaterName: (schedule as any).cinemaRoom?.name || "Unknown Theater",
    showtime: new Date((schedule as any).start_movie_time || new Date()),
    seatNumber:
      (seat as any).id ||
      `${(seat as any).seat_row}${(seat as any).seat_column}`,
    status: backendTicket.is_used ? "used" : "valid",
    issuedAt: new Date(),
    validUntil: new Date((schedule as any).end_movie_time || new Date()),
    seatType: backendTicket.seat_type
      ? {
          id: String(backendTicket.seat_type.id),
          name: backendTicket.seat_type.name,
          basePrice: 0,
          description: backendTicket.seat_type.name,
        }
      : undefined,
    ticketType: undefined,
  };
};

// Server-side function to fetch tickets with authentication
export async function fetchTicketsServerSide(): Promise<{
  tickets: Ticket[];
  error?: string;
  stats?: {
    valid: number;
    used: number;
    total: number;
  };
}> {
  try {
    const ticketsResponse = await ticketsApi.getAll();
    // Transform backend tickets to frontend tickets
    const tickets = (ticketsResponse.data || []).map(transformBackendTicket);

    // Extract real stats from backend response and convert to expected format
    const stats = {
      valid: ticketsResponse.totalValid || 0,
      used: ticketsResponse.totalUsed || 0,
      total: ticketsResponse.total || tickets.length,
    };

    return { tickets, stats };
  } catch (error) {
    console.error("Server-side ticket fetch error:", error);
    return {
      tickets: [],
      error: error instanceof Error ? error.message : "Failed to fetch tickets",
      stats: { valid: 0, used: 0, total: 0 },
    };
  }
}

// Get ticket statistics
export function getTicketStats(tickets: Ticket[]) {
  const stats = tickets.reduce(
    (acc, ticket) => {
      if (ticket.status === "valid") {
        acc.valid++;
      } else if (ticket.status === "used") {
        acc.used++;
      }
      return acc;
    },
    { valid: 0, used: 0, total: tickets.length }
  );

  return stats;
}
