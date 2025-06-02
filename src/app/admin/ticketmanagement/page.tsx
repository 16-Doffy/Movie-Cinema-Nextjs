"use client";

import { useState } from "react";
import { Ticket } from "@/types";
import { useTickets } from "@/hooks";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { TicketCard } from "@/components/admin/ticket-card";
import { TicketFilters } from "@/components/admin/ticket-filters";
import { PrintTicket } from "@/components/admin/print-ticket";
import { QRScanner } from "@/components/admin/qr-scanner";
import {
  Settings,
  Download,
  RefreshCw,
  Plus,
  Grid,
  List,
  Printer,
  X,
  BarChart3,
  Users,
  Ticket as TicketIcon,
  Filter,
  QrCode,
} from "lucide-react";
import { exportTicketsToCSV, logAdminAction, AdminError } from "@/lib/admin-utils";

export default function TicketManagementPage() {
  const {
    tickets,
    filteredTickets,
    loading,
    error,
    filters,
    setFilters,
    stats,
    updateTicketStatus,
    pagination,
    handlePageChange,
    handleItemsPerPageChange,
  } = useTickets();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const handlePrintTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setShowPrintModal(true);
    logAdminAction('Print ticket requested', { ticketId: ticket.id, movieTitle: ticket.movieTitle });
  };

  const handlePrint = () => {
    if (selectedTicket) {
      logAdminAction('Ticket printed', { ticketId: selectedTicket.id });
    }
    window.print();
  };

  const handleViewTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    logAdminAction('Ticket viewed', { ticketId: ticket.id, movieTitle: ticket.movieTitle });
    // Could open a detailed view modal in the future
  };

  const handleEditTicket = (ticket: Ticket) => {
    logAdminAction('Ticket edit requested', { ticketId: ticket.id, movieTitle: ticket.movieTitle });
    // Could open an edit modal in the future
  };

  const handleDeleteTicket = (ticketId: string) => {
    logAdminAction('Ticket deletion requested', { ticketId }, 'warn');
    // Could show confirmation dialog in the future
  };

  const handleStatusChange = async (
    ticketId: string,
    status: Ticket["status"]
  ) => {
    try {
      await updateTicketStatus(ticketId, status);
      logAdminAction('Ticket status updated', { ticketId, newStatus: status });
    } catch (error) {
      logAdminAction('Ticket status update failed', { ticketId, status, error }, 'error');
    }
  };

  const handleClearFilters = () => {
    setFilters({});
    logAdminAction('Filters cleared');
  };

  const handleScanResult = async (scannedTicketId: string) => {
    try {
      logAdminAction('QR scan attempted', { scannedTicketId });
      
      // Find the ticket by ID (search in all filtered tickets, not just current page)
      const ticket = filteredTickets.find(
        (t) =>
          t.id === scannedTicketId ||
          t.barcode === scannedTicketId ||
          t.qrCode === scannedTicketId
      );

      if (!ticket) {
        logAdminAction('QR scan failed - ticket not found', { scannedTicketId }, 'warn');
        return {
          success: false,
          message: `Ticket not found: ${scannedTicketId}`,
        };
      }

      if (ticket.status === "used") {
        logAdminAction('QR scan failed - ticket already used', { scannedTicketId, usedDate: ticket.showtime }, 'warn');
        return {
          success: false,
          message: `Ticket already used on ${ticket.showtime.toLocaleDateString()}`,
        };
      }

      if (ticket.status === "cancelled") {
        logAdminAction('QR scan failed - ticket cancelled', { scannedTicketId }, 'warn');
        return {
          success: false,
          message: "Cannot use cancelled ticket",
        };
      }

      if (ticket.status === "expired") {
        logAdminAction('QR scan failed - ticket expired', { scannedTicketId }, 'warn');
        return {
          success: false,
          message: "Ticket has expired",
        };
      }

      // Update ticket status to used
      await updateTicketStatus(ticket.id, "used");
      logAdminAction('QR scan successful - ticket marked as used', { 
        scannedTicketId, 
        ticketId: ticket.id,
        movieTitle: ticket.movieTitle,
        memberName: ticket.memberName 
      });

      return {
        success: true,
        message: `Ticket successfully marked as used!`,
        ticket: ticket,
      };
    } catch (error) {
      logAdminAction('QR scan error', { scannedTicketId, error }, 'error');
      return {
        success: false,
        message: "Error processing ticket. Please try again.",
      };
    }
  };

  const handleExportData = () => {
    try {
      logAdminAction('CSV export initiated', { totalTickets: filteredTickets.length });
      exportTicketsToCSV(filteredTickets);
      logAdminAction('CSV export successful', { exportedCount: filteredTickets.length });
    } catch (error) {
      if (error instanceof AdminError) {
        logAdminAction('CSV export failed', { error: error.message }, 'error');
        // Could show error toast to user
        alert(error.message);
      } else {
        logAdminAction('CSV export failed with unexpected error', { error }, 'error');
        alert('Failed to export tickets. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
            <div
              className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-secondary rounded-full animate-spin mx-auto"
              style={{
                animationDirection: "reverse",
                animationDuration: "1.5s",
              }}
            />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-foreground">
              Loading Ticket Management
            </h2>
            <p className="text-muted-foreground">
              Fetching ticket data and analytics...
            </p>
          </div>
        </div>
      </div>
    );
  }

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
                    <span>{pagination.totalItems} Total Tickets</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{stats.valid + stats.used} Active</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setShowScanner(true)}
                className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <QrCode className="h-4 w-4 mr-2" />
                Scan Ticket
              </Button>

              <Button
                variant="outline"
                onClick={handleExportData}
                className="hidden sm:flex bg-gradient-to-r from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-700 hover:from-emerald-100 hover:to-emerald-200 hover:border-emerald-300 transition-all duration-300 hover:scale-105"
              >
                <Download className="h-4 w-4 mr-2" />
                Export ({pagination.totalItems} items)
              </Button>

              <Button
                variant="outline"
                className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 text-blue-700 hover:from-blue-100 hover:to-blue-200 hover:border-blue-300 transition-all duration-300 hover:scale-105"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Ticket
              </Button>

              <Button
                variant="outline"
                className="bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200 text-gray-700 hover:from-gray-100 hover:to-gray-200 hover:border-gray-300 transition-all duration-300 hover:scale-105"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <TicketFilters
        filters={filters}
        onFiltersChange={setFilters}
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
                  {pagination.totalItems}
                </span>
              </h2>
              <p className="text-muted-foreground mt-1">
                {pagination.totalItems === 0
                  ? "No tickets found matching your filters"
                  : `Showing ${pagination.startItem} to ${pagination.endItem} of ${pagination.totalItems} tickets`}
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
        {tickets.length > 0 ? (
          <>
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8"
                  : "space-y-6"
              }
            >
              {tickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onPrint={handlePrintTicket}
                  onView={handleViewTicket}
                  onEdit={handleEditTicket}
                  onDelete={handleDeleteTicket}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8">
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                itemsPerPage={pagination.itemsPerPage}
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
                <p className="text-muted-foreground">
                  No tickets match your current filter criteria. Try adjusting
                  your filters or create a new ticket.
                </p>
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
                <Button className="bg-gradient-to-r from-primary to-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Ticket
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScanner
          onScanResult={handleScanResult}
          onClose={() => setShowScanner(false)}
        />
      )}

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
                    Preview and print ticket for {selectedTicket.memberName}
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
