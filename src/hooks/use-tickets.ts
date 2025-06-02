import { useState, useEffect, useMemo } from 'react';
import { Ticket, TicketFilter } from '@/types';
import { MOCK_TICKETS } from '@/constants';

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TicketFilter>({});
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  useEffect(() => {
    // Simulate API call
    const fetchTickets = async () => {
      try {
        setLoading(true);
        // In a real app, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setTickets(MOCK_TICKETS);
      } catch {
        setError('Failed to fetch tickets');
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
          ticket.memberName.toLowerCase().includes(searchLower) ||
          ticket.memberEmail.toLowerCase().includes(searchLower) ||
          ticket.movieTitle.toLowerCase().includes(searchLower) ||
          ticket.id.toLowerCase().includes(searchLower) ||
          ticket.seatNumber.toLowerCase().includes(searchLower)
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
    const valid = tickets.filter(t => t.status === 'valid').length;
    const used = tickets.filter(t => t.status === 'used').length;
    const cancelled = tickets.filter(t => t.status === 'cancelled').length;
    const expired = tickets.filter(t => t.status === 'expired').length;
    const totalRevenue = tickets
      .filter(t => t.status !== 'cancelled')
      .reduce((sum, t) => sum + t.price, 0);

    return { total, valid, used, cancelled, expired, totalRevenue };
  }, [tickets]);

  const updateTicketStatus = async (ticketId: string, status: Ticket['status']) => {
    try {
      setTickets(prev => 
        prev.map(ticket => 
          ticket.id === ticketId ? { ...ticket, status } : ticket
        )
      );
      // In a real app, this would be an API call
      return true;
    } catch {
      setError('Failed to update ticket');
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

  const generateBarcode = (ticketId: string): string => {
    // Simple barcode generation - in real app, use proper barcode library
    return `${Date.now()}${ticketId}`.slice(-12);
  };

  const generateQRCode = (ticket: Ticket): string => {
    // Generate QR code data - in real app, use QR code library
    return `TICKET:${ticket.id}:${ticket.movieTitle}:${ticket.showtime.toISOString()}:${ticket.seatNumber}`;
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