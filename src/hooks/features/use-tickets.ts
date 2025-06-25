import { useState, useEffect, useMemo } from "react";
import { Ticket, TicketFilter } from "@/types";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TicketFilter>({});

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(3);

  // Utility functions
  const generateBarcode = (ticketId: string): string => {
    // Simple barcode generation - in real app, use proper barcode library
    return `${Date.now()}${ticketId}`.slice(-12);
  };

  const generateQRCode = (ticket: {
    id: string;
    movieTitle: string;
    showtime: Date;
    seatNumber: string;
  }): string => {
    // Generate QR code data - in real app, use QR code library
    return `TICKET:${ticket.id}:${
      ticket.movieTitle
    }:${ticket.showtime.toISOString()}:${ticket.seatNumber}`;
  };

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const token = Cookies.get("accessToken");

        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await fetch(`${API_URL}/ticket`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Transform and validate the data to match our Ticket interface
        const transformedTickets = (Array.isArray(data) ? data : [])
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
                  id: item.seat_type.id,
                  name: item.seat_type.name,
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
              barcode: item.barcode || generateBarcode(item.id || ""),
              qrCode:
                item.qrCode ||
                item.qr_code ||
                generateQRCode({
                  id: item.id || "",
                  movieTitle,
                  showtime,
                  seatNumber,
                }),
              status: ticketStatus,
              validUntil,
              seatType,
              ticketType,
            };
          })
          .filter((ticket): ticket is Ticket => ticket !== null);

        setTickets(transformedTickets);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch tickets"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  // Reset to first page when items per page changes
  useEffect(() => {
    setCurrentPage(1);
  }, [itemsPerPage]);

  // Filter tickets based on current filters
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      if (filters.status && ticket.status !== filters.status) return false;
      if (filters.dateFrom && new Date(ticket.showtime) < filters.dateFrom)
        return false;
      if (filters.dateTo && new Date(ticket.showtime) > filters.dateTo)
        return false;
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        return (
          (ticket.movieTitle || "").toLowerCase().includes(searchLower) ||
          (ticket.id || "").toLowerCase().includes(searchLower) ||
          (ticket.seatNumber || "").toLowerCase().includes(searchLower)
        );
      }
      return true;
    });
  }, [tickets, filters]);

  const paginationInfo = useMemo(() => {
    const totalItems = filteredTickets.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedTickets = filteredTickets.slice(startIndex, endIndex);

    return {
      totalItems,
      totalPages,
      currentPage,
      itemsPerPage,
      paginatedTickets,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
      startItem: startIndex + 1,
      endItem: Math.min(endIndex, totalItems),
    };
  }, [filteredTickets, currentPage, itemsPerPage]);

  const stats = useMemo(() => {
    const total = tickets.length;
    const valid = tickets.filter((t) => t.status === "valid").length;
    const used = tickets.filter((t) => t.status === "used").length;

    return { total, valid, used };
  }, [tickets]);

  const updateTicketStatus = async (
    ticketId: string,
    status: Ticket["status"]
  ) => {
    try {
      const token = Cookies.get("accessToken");
      if (!token) {
        throw new Error("No authentication token found");
      }

      if (status === "used") {
        const response = await fetch(`${API_URL}/ticket/tickets/mark-used`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ seatIds: [ticketId] }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      setTickets((prev) =>
        prev.map((ticket) =>
          ticket.id === ticketId ? { ...ticket, status } : ticket
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update ticket");
      return false;
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= paginationInfo.totalPages) {
      setCurrentPage(page);
    }
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page
  };

  return {
    tickets: paginationInfo.paginatedTickets,
    filteredTickets,
    allTickets: tickets,
    loading,
    error,
    filters,
    setFilters,
    stats,
    updateTicketStatus,
    generateBarcode,
    generateQRCode,
    pagination: paginationInfo,
    currentPage,
    itemsPerPage,
    handlePageChange,
    handleItemsPerPageChange,
  };
}
