"use client";

import { useState } from "react";
import React from "react";
import { createRoot } from "react-dom/client";
import { Ticket, TicketFilter } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { TicketCard } from "@/components/admin/ticket-management/ticket-card";
import { TicketFilters } from "@/components/admin/ticket-management/ticket-filters";
import { PrintTicket } from "@/components/admin/ticket-management/print-ticket";
import { useTicketManagement } from "@/hooks/features/use-tickets";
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

export default function TicketManagementClient() {
  const {
    tickets,
    loading,
    error: queryError,
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    searchTerm,
    statusFilter,
    startDate,
    endDate,
    selectedTicket,
    showPrintModal,
    statistics,
    actions: {
      setSearchTerm,
      setStatusFilter,
      setCurrentPage,
      setItemsPerPage,
      setDateFilter,
      clearFilters,
      viewTicketDetail,
      closeTicketDetail,
      refreshTickets,
    },
  } = useTicketManagement();

  const error = queryError;
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Build filters object for TicketFilters component
  const filters: TicketFilter = {
    searchTerm,
    status: statusFilter === "all" ? undefined : statusFilter,
    dateFrom: startDate ? new Date(startDate) : undefined,
    dateTo: endDate ? new Date(endDate) : undefined,
  };

  const handlePrintTicket = (ticket: Ticket) => {
    // Create a new window for printing
    const printWindow = window.open(
      "",
      "_blank",
      "width=800,height=1000,scrollbars=yes"
    );

    if (printWindow) {
      // Create a temporary div to render the PrintTicket component
      const tempDiv = document.createElement("div");
      tempDiv.style.position = "absolute";
      tempDiv.style.left = "-9999px";
      tempDiv.style.top = "-9999px";
      document.body.appendChild(tempDiv);

      // Use React to render the PrintTicket component
      const root = createRoot(tempDiv);
      root.render(React.createElement(PrintTicket, { ticket }));

      // Wait for rendering, then capture the HTML
      setTimeout(() => {
        const printHTML = tempDiv.innerHTML;

        // Get all CSS from the current document
        const styles = Array.from(document.styleSheets)
          .map((styleSheet) => {
            try {
              return Array.from(styleSheet.cssRules)
                .map((rule) => rule.cssText)
                .join("\n");
            } catch (e) {
              // Handle cross-origin or other access issues
              return "";
            }
          })
          .join("\n");

        // Create the print window content
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Print Ticket - ${ticket.movieTitle}</title>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1">
              <script src="https://cdn.tailwindcss.com"></script>
              <style>
                ${styles}
                
                /* Enhanced print styles to preserve colors and layouts */
                @media print {
                  * {
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  
                  body {
                    margin: 0 !important;
                    padding: 20px !important;
                    background: white !important;
                  }
                  
                  .print\\:shadow-none {
                    box-shadow: none !important;
                  }
                  
                  /* Ensure gradients and backgrounds print */
                  .bg-gradient-to-r,
                  .bg-gradient-to-br,
                  .bg-gradient-to-t,
                  .bg-primary,
                  .text-primary,
                  .border-primary {
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                  }
                  
                  /* Force glass effects to show */
                  .glass-effect,
                  .glass-effect-strong {
                    background: rgba(255, 255, 255, 0.1) !important;
                    border: 1px solid rgba(255, 255, 255, 0.2) !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                  }
                }
                
                /* Base styles for the print version */
                body {
                  font-family: system-ui, -apple-system, sans-serif;
                  -webkit-print-color-adjust: exact !important;
                  color-adjust: exact !important;
                }
                
                /* Ensure all background colors and gradients are preserved */
                * {
                  -webkit-print-color-adjust: exact !important;
                  color-adjust: exact !important;
                }
              </style>
            </head>
            <body>
              ${printHTML}
              
              <script>
                // Auto-trigger print dialog when window loads
                window.onload = function() {
                  setTimeout(function() {
                    window.print();
                    // Close window after printing
                    window.onafterprint = function() {
                      window.close();
                    };
                  }, 1000);
                };
              </script>
            </body>
          </html>
        `);

        printWindow.document.close();

        // Clean up
        root.unmount();
        document.body.removeChild(tempDiv);

        logAdminAction("Print ticket requested", {
          ticketId: ticket.id,
          movieTitle: ticket.movieTitle,
        });
      }, 500);
    } else {
      alert("Please allow pop-ups to print the ticket.");
    }
  };

  const handlePrint = () => {
    if (selectedTicket) {
      handlePrintTicket(selectedTicket);
    }
  };

  const handleClearFilters = () => {
    clearFilters();
    logAdminAction("Filters cleared");
  };

  const handleRefresh = () => {
    refreshTickets();
    logAdminAction("Tickets refreshed");
  };

  const handleExportData = () => {
    try {
      logAdminAction("CSV export initiated", {
        totalTickets: tickets.length,
      });
      exportTicketsToCSV(tickets);
      logAdminAction("CSV export successful", {
        exportedCount: tickets.length,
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
  };

  const handleFiltersChange = (newFilters: TicketFilter) => {
    setSearchTerm(newFilters.searchTerm || "");
    setStatusFilter(newFilters.status || "all");

    // Handle date filters safely to avoid date picker issues
    const newStartDate = newFilters.dateFrom
      ? newFilters.dateFrom.toISOString().split("T")[0]
      : "";
    const newEndDate = newFilters.dateTo
      ? newFilters.dateTo.toISOString().split("T")[0]
      : "";

    setDateFilter(newStartDate, newEndDate);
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
    <main className="space-y-8" role="main">
      <h1 className="sr-only">Ticket Management Dashboard</h1>
      <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl animate-fade-in-up">
        <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
        {/* Subtle moving grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(90deg, currentColor 1px, transparent 1px), linear-gradient(currentColor 1px, transparent 1px)`,
            backgroundSize: "20px 20px",
            animation: "grid-move 20s linear infinite",
          }}
        />
        <div className="relative p-8 md:p-12 group">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 group-hover:scale-105 transition-transform duration-500">
                  Ticket Management
                </h2>
              </div>
              <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 group-hover:text-foreground/80 transition-colors duration-300">
                Comprehensive ticket management with all cinema details in one
                powerful dashboard
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={handleExportData}
                aria-label="Export tickets to CSV file"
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
              <p className="text-2xl font-bold text-blue-500">
                {statistics.total}
              </p>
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
              <p className="text-2xl font-bold text-green-500">
                {statistics.totalValid}
              </p>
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
              <p className="text-2xl font-bold text-orange-500">
                {statistics.totalUsed}
              </p>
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
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className="h-8 w-8 p-0"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className="h-8 w-8 p-0"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Results Info */}
      {tickets.length > 0 && (
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              Showing{" "}
              <span className="text-foreground font-bold">
                {(currentPage - 1) * itemsPerPage + 1}-
                {Math.min(currentPage * itemsPerPage, totalItems)}
              </span>{" "}
              of <span className="text-foreground font-bold">{totalItems}</span>{" "}
              tickets
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
          </div>
        </div>
      )}

      {/* Tickets Grid/List */}
      {loading && !tickets.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 bg-muted/20 rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <TicketIcon className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No tickets found
          </h3>
          <p className="text-muted-foreground">
            {searchTerm || statusFilter !== "all" || startDate || endDate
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
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              handlePrint={handlePrintTicket}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            totalItems={totalItems}
          />
        </div>
      )}
    </main>
  );
}
