"use client";

import { useState, useMemo } from "react";
import { Ticket, TicketFilter } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { TicketCard } from "@/components/admin/ticketmanagement/ticket-card";
import { TicketFilters } from "@/components/admin/ticketmanagement/ticket-filters";
import { PrintTicket } from "@/components/admin/ticketmanagement/print-ticket";
import { useTickets } from "@/hooks/features/use-tickets";
import { BackendTicket } from "@/api/modules/tickets";
import {
  Download,
  RefreshCw,
  Grid,
  List,
  Printer,
  X,
  BarChart3,
  Users,
  Ticket as TicketIcon,
  Filter,
} from "lucide-react";
import {
  exportTicketsToCSV,
  logAdminAction,
  AdminError,
} from "@/lib/admin-utils";
import Modal from "@/components/ui/Modal/Modal";

interface TicketManagementClientProps {
  initialTickets: Ticket[];
  initialStats: {
    valid: number;
    used: number;
    total: number;
  };
  error?: string;
}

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

export default function TicketManagementClient({
  initialTickets,
  initialStats,
  error: initialError,
}: TicketManagementClientProps) {
  // Use React Query for real-time data updates
  const {
    data: ticketsResponse,
    isLoading,
    error: queryError,
    refetch,
  } = useTickets();

  // Transform backend tickets to frontend tickets
  const transformedTickets = useMemo(() => {
    if (ticketsResponse?.data) {
      return ticketsResponse.data.map(transformBackendTicket);
    }
    return initialTickets;
  }, [ticketsResponse?.data, initialTickets]);

  const error = queryError?.message || initialError;

  const [filters, setFilters] = useState<TicketFilter>({});
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(3);

  // Calculate stats from real backend totals or fallback to current page data
  const stats = useMemo(() => {
    // Use real totals from backend if available
    if (
      ticketsResponse?.totalValid !== undefined &&
      ticketsResponse?.totalUsed !== undefined
    ) {
      return {
        valid: ticketsResponse.totalValid,
        used: ticketsResponse.totalUsed,
        total: ticketsResponse.total || transformedTickets.length,
      };
    }

    // Fallback to calculating from current page data
    return transformedTickets.reduce(
      (acc, ticket) => {
        if (ticket.status === "valid") {
          acc.valid++;
        } else if (ticket.status === "used") {
          acc.used++;
        }
        return acc;
      },
      { valid: 0, used: 0, total: transformedTickets.length }
    );
  }, [ticketsResponse, transformedTickets]);

  // Filter tickets based on current filters
  const filteredTickets = useMemo(() => {
    return transformedTickets.filter((ticket) => {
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
  }, [transformedTickets, filters]);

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

  const handlePrintTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setShowPrintModal(true);
    logAdminAction("Print ticket requested", {
      ticketId: ticket.id,
      movieTitle: ticket.movieTitle,
    });
  };

  const handlePrint = () => {
    if (selectedTicket) {
      logAdminAction("Ticket printed", { ticketId: selectedTicket.id });
    }
    window.print();
  };

  const handleClearFilters = () => {
    setFilters({});
    setCurrentPage(1);
    logAdminAction("Filters cleared");
  };

  const handleRefresh = () => {
    refetch();
    logAdminAction("Tickets refreshed");
  };

  const handleExportData = () => {
    try {
      logAdminAction("CSV export initiated", {
        totalTickets: filteredTickets.length,
      });
      exportTicketsToCSV(filteredTickets);
      logAdminAction("CSV export successful", {
        exportedCount: filteredTickets.length,
      });
    } catch (error) {
      if (error instanceof AdminError) {
        logAdminAction("CSV export failed", { error: error.message }, "error");
        alert(error.message);
      } else {
        logAdminAction(
          "CSV export failed with unexpected error",
          { error },
          "error"
        );
        alert("Failed to export tickets. Please try again.");
      }
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  const handleFiltersChange = (newFilters: TicketFilter) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  if (error) {
    return (
      <div className="min-h-[60vh] bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <X className="h-10 w-10 text-red-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              Error Loading Data
            </h2>
            <p className="text-red-600 font-medium">{error}</p>
            <p className="text-muted-foreground">
              Please try refreshing the page or contact support if the issue
              persists.
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Enhanced Header */}
      <div className="border-b bg-gradient-to-r from-card via-card to-card/95 shadow-lg rounded-lg">
        <div className="px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg">
                <TicketIcon className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Ticket Management
                </h1>
                <p className="text-muted-foreground mt-2 text-lg">
                  Comprehensive ticket management and analytics platform
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={handleRefresh}
                disabled={isLoading}
                variant="outline"
                className="border-primary/20 text-primary hover:bg-primary/10"
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                />
                {isLoading ? "Refreshing..." : "Refresh"}
              </Button>
              <Button
                onClick={handleExportData}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/20 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <TicketIcon className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-blue-400 font-medium">Total Tickets</p>
              <p className="text-2xl font-bold text-blue-500">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 border border-green-500/20 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500/20 rounded-lg">
              <Users className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-green-400 font-medium">
                Valid Tickets
              </p>
              <p className="text-2xl font-bold text-green-500">{stats.valid}</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border border-orange-500/20 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-500/20 rounded-lg">
              <BarChart3 className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-orange-400 font-medium">
                Used Tickets
              </p>
              <p className="text-2xl font-bold text-orange-500">{stats.used}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and View Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex-1">
          <TicketFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-1">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-8 w-8 p-0"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="h-8 w-8 p-0"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Results Info */}
      {filteredTickets.length > 0 && (
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              Showing{" "}
              <span className="text-foreground font-bold">
                {paginationInfo.startItem}-{paginationInfo.endItem}
              </span>{" "}
              of{" "}
              <span className="text-foreground font-bold">
                {paginationInfo.totalItems}
              </span>{" "}
              tickets
              {ticketsResponse?.totalValid !== undefined && (
                <>
                  {" "}
                  • Valid:{" "}
                  <span className="text-green-400 font-bold">
                    {stats.valid}
                  </span>{" "}
                  • Used:{" "}
                  <span className="text-blue-400 font-bold">{stats.used}</span>
                </>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">
              Page {paginationInfo.currentPage} of {paginationInfo.totalPages}
            </span>
          </div>
        </div>
      )}

      {/* Tickets Grid/List */}
      {isLoading && !transformedTickets.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 bg-muted/20 rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <TicketIcon className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No tickets found
          </h3>
          <p className="text-muted-foreground">
            {filters.searchTerm ||
            filters.status ||
            filters.dateFrom ||
            filters.dateTo
              ? "Try adjusting your filters"
              : "No tickets have been created yet"}
          </p>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "space-y-4"
          }
        >
          {paginationInfo.paginatedTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onPrint={() => handlePrintTicket(ticket)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {paginationInfo.totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            currentPage={paginationInfo.currentPage}
            totalPages={paginationInfo.totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={paginationInfo.itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            totalItems={paginationInfo.totalItems}
          />
        </div>
      )}

      {/* Print Modal */}
      {showPrintModal && selectedTicket && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto shadow-2xl border border-border/50">
            <div className="flex items-center justify-between p-6 border-b border-border/50 bg-gradient-to-r from-card via-card to-card/95">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20">
                  <Printer className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">
                    Print Ticket
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Preview and print ticket
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Button
                  onClick={handlePrint}
                  className="print:hidden bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Print Ticket
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowPrintModal(false)}
                  className="print:hidden hover:bg-muted transition-all duration-300"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="p-6">
              <PrintTicket ticket={selectedTicket} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
