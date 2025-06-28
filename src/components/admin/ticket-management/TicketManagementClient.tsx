"use client";

import { useState, useMemo } from "react";
import { Ticket, TicketFilter } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { TicketCard } from "@/components/admin/ticket-card";
import { TicketFilters } from "@/components/admin/ticket-filters";
import { PrintTicket } from "@/components/admin/print-ticket";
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

interface TicketManagementClientProps {
  initialTickets: Ticket[];
  initialStats: {
    valid: number;
    used: number;
    total: number;
  };
  error?: string;
}

export default function TicketManagementClient({
  initialTickets,
  initialStats,
  error: initialError,
}: TicketManagementClientProps) {
  const [tickets] = useState<Ticket[]>(initialTickets);
  const [error] = useState<string | null>(initialError || null);
  const [filters, setFilters] = useState<TicketFilter>({});
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(3);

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
            onClick={() => window.location.reload()}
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
                <h1 className="text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Ticket Management
                </h1>
                <p className="text-muted-foreground mt-2 text-lg">
                  Comprehensive ticket management and analytics platform
                </p>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span>Live Data</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <TicketIcon className="h-4 w-4" />
                    <span>{initialStats.total} Total Tickets</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{initialStats.valid + initialStats.used} Active</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={handleExportData}
                className="hidden sm:flex bg-gradient-to-r from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-700 hover:from-emerald-100 hover:to-emerald-200 hover:border-emerald-300 transition-all duration-300 hover:scale-105"
              >
                <Download className="h-4 w-4 mr-2" />
                Export ({paginationInfo.totalItems} items)
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <TicketFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Enhanced Tickets Section */}
      <div className="space-y-6">
        {/* Section Header */}
        <div className="flex items-center justify-between p-6 bg-gradient-to-r from-card via-card to-card/95 rounded-2xl border border-border/50 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
                Tickets
                <span className="inline-flex items-center justify-center px-3 py-1 text-sm font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-full">
                  {paginationInfo.totalItems}
                </span>
              </h2>
              <p className="text-muted-foreground mt-1">
                {paginationInfo.totalItems === 0
                  ? "No tickets found matching your filters"
                  : `Showing ${paginationInfo.startItem} to ${paginationInfo.endItem} of ${paginationInfo.totalItems} tickets`}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>View Mode:</span>
            </div>
            <div className="flex items-center bg-muted/50 rounded-lg p-1">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className={`transition-all duration-300 ${
                  viewMode === "grid"
                    ? "bg-gradient-to-r from-primary to-primary/90 shadow-md"
                    : "hover:bg-muted"
                }`}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className={`transition-all duration-300 ${
                  viewMode === "list"
                    ? "bg-gradient-to-r from-primary to-primary/90 shadow-md"
                    : "hover:bg-muted"
                }`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Tickets Grid/List */}
        {paginationInfo.paginatedTickets.length > 0 ? (
          <>
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8"
                  : "space-y-6"
              }
            >
              {paginationInfo.paginatedTickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onPrint={handlePrintTicket}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8">
              <Pagination
                currentPage={paginationInfo.currentPage}
                totalPages={paginationInfo.totalPages}
                totalItems={paginationInfo.totalItems}
                itemsPerPage={paginationInfo.itemsPerPage}
                onPageChange={handlePageChange}
                onItemsPerPageChange={handleItemsPerPageChange}
              />
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto space-y-6">
              <div className="w-24 h-24 bg-gradient-to-br from-muted to-muted/50 rounded-full flex items-center justify-center mx-auto">
                <TicketIcon className="h-12 w-12 text-muted-foreground/50" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-foreground">
                  No Tickets Found
                </h3>
              </div>
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  onClick={handleClearFilters}
                  className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 text-blue-700 hover:from-blue-100 hover:to-blue-200"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Print Modal */}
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