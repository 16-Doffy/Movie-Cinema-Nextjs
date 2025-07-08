import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  showItemsPerPage?: boolean;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  showItemsPerPage = true,
}: PaginationProps) {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Memoize pagination buttons for performance (similar to OrderManagement)
  const paginationButtons = () => {
    const buttons = [];
    const showButtons = Math.min(5, totalPages);

    let startPage;
    if (totalPages <= 5) {
      startPage = 1;
    } else if (currentPage <= 3) {
      startPage = 1;
    } else if (currentPage >= totalPages - 2) {
      startPage = totalPages - 4;
    } else {
      startPage = currentPage - 2;
    }

    for (let i = 0; i < showButtons; i++) {
      const pageNum = startPage + i;
      buttons.push(
        <button
          key={pageNum}
          onClick={() => onPageChange(pageNum)}
          className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg ${
            currentPage === pageNum
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/25 border-2 border-blue-400/50"
              : "glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 hover:shadow-gray-500/20"
          }`}
        >
          {pageNum}
        </button>
      );
    }
    return buttons;
  };

  if (totalPages <= 1) {
    return (
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {totalItems} {totalItems === 1 ? "item" : "items"}
        </div>
        {showItemsPerPage && onItemsPerPageChange && (
          <div className="flex items-center space-x-2">
            <label
              htmlFor="items-per-page-select"
              className="text-sm text-muted-foreground"
            >
              Items per page:
            </label>
            <select
              id="items-per-page-select"
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(parseInt(e.target.value))}
              className="px-3 py-1 bg-background border border-border rounded-md text-sm text-foreground focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
              aria-label="Select number of items to display per page"
            >
              <option value={10}>10</option>
              <option value={12}>12</option>
              <option value={20}>20</option>
              <option value={40}>40</option>
            </select>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-8 pt-6 border-t border-blue-500/20">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Items info and per-page selector */}
        <div className="flex items-center space-x-4">
          <div
            className="text-sm text-gray-400"
            role="status"
            aria-live="polite"
          >
            Showing {startItem} to {endItem} of {totalItems} items
          </div>

          {showItemsPerPage && onItemsPerPageChange && (
            <div className="flex items-center space-x-2">
              <label
                htmlFor="pagination-items-per-page"
                className="text-sm text-gray-400"
              >
                Items per page:
              </label>
              <select
                id="pagination-items-per-page"
                value={itemsPerPage}
                onChange={(e) => onItemsPerPageChange(parseInt(e.target.value))}
                className="glass-effect border border-gray-600/50 rounded-lg px-3 py-2 text-white bg-gray-800/50 focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                aria-label="Select number of items to display per page"
              >
                <option value={10}>10</option>
                <option value={12}>12</option>
                <option value={20}>20</option>
                <option value={40}>40</option>
              </select>
            </div>
          )}
        </div>

        {/* Pagination controls */}
        <nav role="navigation" aria-label="Pagination Navigation">
          <div className="flex items-center gap-3 flex-wrap">
            {/* First page */}
            <button
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
              className="p-3 rounded-xl glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
              title="First page"
            >
              <ChevronsLeft className="h-5 w-5" />
            </button>

            {/* Previous page */}
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-3 rounded-xl glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
              title="Previous page"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            {/* Page numbers */}
            {paginationButtons()}

            {/* Next page */}
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-3 rounded-xl glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
              title="Next page"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Last page */}
            <button
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="p-3 rounded-xl glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
              title="Last page"
            >
              <ChevronsRight className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
