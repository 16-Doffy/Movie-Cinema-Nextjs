import { cookies } from "next/headers";
import { Ticket } from "@/api/types";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

// Server-side function to fetch tickets with authentication
export async function fetchTicketsServerSide(): Promise<{
  tickets: Ticket[];
  error?: string;
}> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return {
        tickets: [],
        error: "No authentication token found",
      };
    }

    const response = await fetch(`${API_URL}/ticket`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      // Add cache control for better performance
      cache: "no-store", // Always fetch fresh data for admin
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Transform and validate the data to match our Ticket interface
    const transformedTickets = transformBackendTickets(data);

    return {
      tickets: transformedTickets,
    };
  } catch (error) {
    console.error("Server-side ticket fetch error:", error);
    return {
      tickets: [],
      error: error instanceof Error ? error.message : "Failed to fetch tickets",
    };
  }
}
function transformBackendTickets(data: any[]): Ticket[] {
  return (Array.isArray(data) ? data : [])
    .map((item: any) => {
      // Only process paid tickets
      if (!item.status) {
        return null;
      }

      // Extract nested data
      const schedule = item.schedule || {};
      const movie = schedule.movie || {};
      const cinemaRoom = schedule.cinemaRoom || {};
      const seat = item.seat || {};

      // Build seat number from seat object
      const seatNumber =
        typeof item.seat?.id === "string"
          ? item.seat.id
          : seat.row && seat.column
          ? `${seat.row}${seat.column}`
          : "N/A";

      // Get movie title
      const movieTitle = movie.name || "Unknown Movie";

      // Get theater name
      const theaterName = cinemaRoom.name || "Unknown Theater";

      // Get showtime
      const showtime = schedule.start_movie_time
        ? new Date(schedule.start_movie_time)
        : new Date();

      // Get valid until date and time
      const validUntil = schedule.end_movie_time
        ? new Date(schedule.end_movie_time)
        : new Date();

      // Determine ticket status based on is_used
      const ticketStatus = item.is_used ? "used" : "valid";

      // Extract seat type and ticket type
      const seatType = item.seat_type
        ? {
            id: String(item.seat_type.id),
            name: item.seat_type.name,
            basePrice: item.seat_type.basePrice || 0,
            description: item.seat_type.description || item.seat_type.name || "Standard",
          }
        : undefined;

      const ticketType = item.ticketType
        ? {
            id: item.ticketType.id,
            name: item.ticketType.name,
          }
        : undefined;

      return {
        id: item.id || "",
        movieTitle,
        theaterName,
        showtime,
        seatNumber,
        status: ticketStatus as "valid" | "used",
        issuedAt: item.created_at ? new Date(item.created_at) : new Date(),
        validUntil,
        seatType,
        ticketType,
      } as Ticket;
    })
    .filter((ticket): ticket is Ticket => ticket !== null);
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
    { valid: 0, used: 0 }
  );

  return {
    ...stats,
    total: tickets.length,
  };
}
