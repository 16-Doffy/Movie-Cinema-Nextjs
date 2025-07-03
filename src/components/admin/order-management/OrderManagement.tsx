import React, { useState, useMemo } from "react";
import { useOrderManagement } from "@/hooks/features/useOrderManagement";
import {
  OrderCard,
  OrderDetailModal,
  OrderEmptyState,
  OrderErrorAlert,
  OrderLoadingSkeleton,
  OrderHeader,
  OrderFilters,
} from "./index";
import ViewModeToggle from "./ViewModeToggle";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import OrderTable from "./OrderTable";

const OrderManagement: React.FC = () => {
  const {
    orders,
    loading,
    error,
    statistics,
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    searchTerm,
    statusFilter,
    startDate,
    endDate,
    paymentMethodFilter,
    sortBy,
    sortOrder,
    selectedOrder,
    showOrderDetail,
    actions: {
      setSearchTerm,
      setStatusFilter,
      setCurrentPage,
      setItemsPerPage,
      setSorting,
      setDateFilter,
      setPaymentMethodFilter,
      clearFilters,
      viewOrderDetail,
      closeOrderDetail,
      refreshOrders,
    },
    helpers: { getStatusColor, formatCurrency, formatDate },
  } = useOrderManagement();

  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const hasActiveFilters =
    searchTerm ||
    statusFilter !== "all" ||
    startDate ||
    endDate ||
    paymentMethodFilter;

  // Memoize pagination buttons for performance
  const paginationButtons = useMemo(() => {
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
          onClick={() => setCurrentPage(pageNum)}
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
  }, [currentPage, totalPages, setCurrentPage]);

  return (
    <div className="relative min-h-screen">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500/3 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-500/3 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-purple-500/3 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <div className="relative container mx-auto p-6 space-y-8">
        {/* Enhanced Header Card */}
        <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-blue-500/30 shadow-2xl shadow-blue-500/10 backdrop-blur-2xl animate-fade-in-up">
          <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/15 via-transparent to-indigo-500/8" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

          <div className="relative p-8 md:p-12 group">
            <OrderHeader
              statistics={statistics}
              onRefresh={refreshOrders}
              loading={loading}
              formatCurrency={formatCurrency}
            />
          </div>
        </div>

        {/* Enhanced Filters Card */}
        <Card className="glass-effect-strong border border-blue-500/20 shadow-xl shadow-blue-500/5 backdrop-blur-xl animate-fade-in animation-delay-600">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500/20 to-indigo-600/20 rounded-xl shadow-lg">
                <BarChart3 className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-blue-300">
                  Advanced Filters
                </h3>
                <p className="text-blue-200/80 text-sm">
                  Filter and search through your orders
                </p>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex-1">
                <OrderFilters
                  searchTerm={searchTerm}
                  statusFilter={statusFilter}
                  startDate={startDate}
                  endDate={endDate}
                  paymentMethodFilter={paymentMethodFilter}
                  onSearchChange={setSearchTerm}
                  onStatusChange={setStatusFilter}
                  onDateRangeChange={setDateFilter}
                  onPaymentMethodChange={setPaymentMethodFilter}
                  onClearFilters={clearFilters}
                />
              </div>
              <div className="flex-shrink-0">
                <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Results Info */}
        {orders.length > 0 && (
          <div className="flex items-center justify-between text-sm animate-slide-up animation-delay-800">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-400" />
              <span className="text-gray-400">
                Showing{" "}
                <span className="text-blue-400 font-bold">{orders.length}</span>{" "}
                of <span className="text-white font-bold">{totalItems}</span>{" "}
                orders
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400">
                Page {currentPage} of {totalPages}
              </span>
            </div>
          </div>
        )}

        {/* Enhanced Results Card */}
        {/* <Card className="glass-effect-strong border border-blue-500/20 shadow-xl shadow-blue-500/5 backdrop-blur-xl animate-fade-in animation-delay-1000"> */}
        <CardContent>
          {loading ? (
            <OrderLoadingSkeleton />
          ) : error ? (
            <OrderErrorAlert error={error} onRetry={refreshOrders} />
          ) : orders.length === 0 ? (
            <OrderEmptyState
              hasFilters={!!hasActiveFilters}
              onClearFilters={clearFilters}
            />
          ) : (
            <>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {orders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onViewDetails={viewOrderDetail}
                      getStatusColor={getStatusColor}
                      formatCurrency={formatCurrency}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              ) : (
                <OrderTable
                  orders={orders}
                  onViewDetails={viewOrderDetail}
                  getStatusColor={getStatusColor}
                  formatCurrency={formatCurrency}
                  formatDate={formatDate}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSortChange={setSorting}
                />
              )}

              {/* Enhanced Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 pt-6 border-t border-blue-500/20">
                  <div className="flex items-center justify-center gap-3 flex-wrap">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="p-3 rounded-xl glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
                      title="First page"
                    >
                      <ChevronsLeft className="h-5 w-5" />
                    </button>

                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-3 rounded-xl glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
                      title="Previous page"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>

                    {paginationButtons}

                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-3 rounded-xl glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
                      title="Next page"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>

                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                      className="p-3 rounded-xl glass-effect border border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
                      title="Last page"
                    >
                      <ChevronsRight className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mt-4 text-center text-sm text-gray-400">
                    <select
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(Number(e.target.value))}
                      className="glass-effect border border-gray-600/50 rounded-lg px-3 py-2 text-white bg-gray-800/50 focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                    >
                      <option value={10}>10 per page</option>
                      <option value={25}>25 per page</option>
                      <option value={50}>50 per page</option>
                      <option value={100}>100 per page</option>
                    </select>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
        {/* </Card> */}
      </div>

      {/* Enhanced Order Detail Modal */}
      <OrderDetailModal
        isOpen={showOrderDetail}
        order={selectedOrder}
        onClose={closeOrderDetail}
        getStatusColor={getStatusColor}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
      />
    </div>
  );
};

export default OrderManagement;
