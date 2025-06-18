import { useState, useEffect, useMemo } from 'react';
import { Ticket, TicketFilter } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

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

  const generateQRCode = (ticket: { id: string; movieTitle: string; showtime: Date; seatNumber: string }): string => {
    // Generate QR code data - in real app, use QR code library
    return `TICKET:${ticket.id}:${ticket.movieTitle}:${ticket.showtime.toISOString()}:${ticket.seatNumber}`;
  };

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const token = sessionStorage.getItem('access_token');
        if (!token) {
          throw new Error('No authentication token found');
        }

        const response = await fetch(`${API_URL}/ticket`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Transform and validate the data to match our Ticket interface
        const transformedTickets = (Array.isArray(data) ? data : []).map((item: any) => {
          // Extract nested data
          const schedule = item.schedule || {};
          const movie = schedule.movie || {};
          const cinemaRoom = schedule.cinemaRoom || {};
          const seat = item.seat || {};
          
          // Build seat number from seat object
          const seatNumber = 
            typeof item.seatNumber === 'string' ? item.seatNumber :
            typeof item.seat_number === 'string' ? item.seat_number :
            typeof seat.id === 'string' ? seat.id :
            (seat.row && seat.column) ? `${seat.row}${seat.column}` :
            'N/A';
          
          // Get movie title
          const movieTitle = movie.name || item.movieTitle || item.movie_title || item.title || 'Unknown Movie';
          
          // Get theater name  
          const theaterName = cinemaRoom.name || item.theaterName || item.theater_name || item.cinema_name || 'Unknown Theater';
          
          // Get showtime
          const showtime = schedule.show_date ? new Date(schedule.show_date) : 
                          item.showtime ? new Date(item.showtime) : new Date();
          
          return {
            id: item.id || '',
            bookingId: item.bookingId || item.booking_id || '',
            userId: item.userId || item.user_id || '',
            movieId: movie.id || item.movieId || item.movie_id || '',
            movieTitle,
            theaterName,
            showtime,
            seatNumber,
            price: typeof item.price === 'number' ? item.price : 0,
            barcode: item.barcode || generateBarcode(item.id || ''),
            qrCode: item.qrCode || item.qr_code || generateQRCode({
              id: item.id || '',
              movieTitle,
              showtime,
              seatNumber
            }),
            status: item.status || 'valid',
            issuedAt: item.issuedAt ? new Date(item.issuedAt) : new Date(),
            validUntil: item.validUntil ? new Date(item.validUntil) : new Date(),
            memberName: item.memberName || item.member_name || item.customer_name || 'Unknown',
            memberEmail: item.memberEmail || item.member_email || item.customer_email || '',
            membershipType: item.membershipType || item.membership_type || 'basic'
          };
        });
        
        setTickets(transformedTickets);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch tickets');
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
    return tickets.filter(ticket => {
      if (filters.status && ticket.status !== filters.status) return false;
      if (filters.movieId && ticket.movieId !== filters.movieId) return false;
      if (filters.membershipType && ticket.membershipType !== filters.membershipType) return false;
      if (filters.dateFrom && new Date(ticket.showtime) < filters.dateFrom) return false;
      if (filters.dateTo && new Date(ticket.showtime) > filters.dateTo) return false;
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        return (
          (ticket.memberName || '').toLowerCase().includes(searchLower) ||
          (ticket.memberEmail || '').toLowerCase().includes(searchLower) ||
          (ticket.movieTitle || '').toLowerCase().includes(searchLower) ||
          (ticket.id || '').toLowerCase().includes(searchLower) ||
          (ticket.seatNumber || '').toLowerCase().includes(searchLower)
        );
      }
      return true;
    });
  }, [tickets, filters]);

  // Pagination calculations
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
      endItem: Math.min(endIndex, totalItems)
    };
  }, [filteredTickets, currentPage, itemsPerPage]);

  // Statistics
  const stats = useMemo(() => {
    const total = tickets.length;
    const valid = tickets.filter(t => t?.status === 'valid').length;
    const used = tickets.filter(t => t?.status === 'used').length;
    const cancelled = tickets.filter(t => t?.status === 'cancelled').length;
    const expired = tickets.filter(t => t?.status === 'expired').length;
    const totalRevenue = tickets
      .filter(t => t?.status !== 'cancelled')
      .reduce((sum, t) => sum + (typeof t?.price === 'number' ? t.price : 0), 0);

    return { total, valid, used, cancelled, expired, totalRevenue };
  }, [tickets]);

  const updateTicketStatus = async (ticketId: string, status: Ticket['status']) => {
    try {
      const token = sessionStorage.getItem('access_token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      if (status === 'used') {
        const response = await fetch(`${API_URL}/ticket/tickets/mark-used`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ seatIds: [ticketId] })
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      // Update local state after successful API call
      setTickets(prev =>
        prev.map(ticket =>
          ticket.id === ticketId ? { ...ticket, status } : ticket
        )
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update ticket');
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
    // Paginated tickets for display
    tickets: paginationInfo.paginatedTickets,
    // All filtered tickets (for export, etc.)
    filteredTickets,
    // All tickets regardless of filters
    allTickets: tickets,
    loading,
    error,
    filters,
    setFilters,
    stats,
    updateTicketStatus,
    generateBarcode,
    generateQRCode,
    // Pagination
    pagination: paginationInfo,
    currentPage,
    itemsPerPage,
    handlePageChange,
    handleItemsPerPageChange,
  };
}