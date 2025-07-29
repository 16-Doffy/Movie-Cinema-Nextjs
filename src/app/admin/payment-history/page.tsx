// app/(dashboard)/payment/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useOrderManagement } from "@/hooks/features/useOrderManagement";
import {
  OrderCard,
  OrderDetailModal,
  OrderEmptyState,
  OrderErrorAlert,
  OrderLoadingSkeleton,
  OrderHeader,
  OrderFilters,
} from "@/components/admin/order-management";
import ViewModeToggle from "@/components/admin/order-management/ViewModeToggle";
import { CardContent } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { TrendingUp } from "lucide-react";
import OrderTable from "@/components/admin/order-management/OrderTable";
import { OrderCancelModal } from "@/components/admin/order-management/OrderCancelModal";
import { RepayOrderModal } from "@/components/admin";
import { EnhancedOrder } from "@/api/modules/orders";
import PaymentStatisticsSummary, {
  PaymentStatistic,
} from "@/components/admin/payment-history/PaymentStatisticsSummary";
import PaymentHeader from "@/components/admin/payment-history/PaymentHeader";
import { paymentMethodsApi } from "@/api/modules/payment-methods";
import { DailyOrderReport } from "@/api/modules/payment-methods";
import PaymentMethodRevenueChart from "@/components/admin/payment-history/PaymentMethodRevenueChart";
import { PaymentMethodEntity } from "@/api/modules/payment-methods";
import OrderAdvancedFilters, {
  OrderFilterValues,
} from "@/components/admin/payment-history/OrderAdvancedFilters";
import ProfitComparisonTable from "@/components/admin/payment-history/ProfitComparisonTable";
import DailyRevenueCard from "@/components/admin/payment-history/DailyRevenueCard";
const PaymentManagement: React.FC = () => {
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
    cancelModalOrder,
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
      adminCancelOrder,
      handleCancelOrder,
      closeCancelModal,
      confirmCancelOrder,
    },
    helpers: { getStatusColor, formatCurrency, formatDate },
    mutations: { adminCancelOrder: adminCancelOrderMutation },
  } = useOrderManagement();

  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [repayModalOrder, setRepayModalOrder] = useState<EnhancedOrder | null>(
    null
  );
  const [showRepayModal, setShowRepayModal] = useState(false);
  const [paymentStatistics, setPaymentStatistics] = useState<
    PaymentStatistic[]
  >([]);
  const [selectedDate, setSelectedDate] = useState(() => {
    // Ưu tiên startDate nếu có, nếu không lấy ngày hôm nay
    if (startDate) return startDate;
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });
  const [totalPaymentMethods, setTotalPaymentMethods] = useState(0);
  const [paymentMethodList, setPaymentMethodList] = useState<
    { id: string | number; name: string }[]
  >([]);
  const statusList = [
    { value: "success", label: "Success" },
    { value: "pending", label: "Pending" },
    { value: "failed", label: "Failed" },
  ];

  const hasActiveFilters =
    searchTerm ||
    statusFilter !== "all" ||
    startDate ||
    endDate ||
    paymentMethodFilter;

  const handleRepayOrder = (order: EnhancedOrder) => {
    setRepayModalOrder(order);
    setShowRepayModal(true);
  };

  const closeRepayModal = () => {
    setShowRepayModal(false);
    setRepayModalOrder(null);
  };

  const handleRepaySuccess = () => {
    refreshOrders();
    closeRepayModal();
  };

  const handleRepayError = (error: string) => {
    console.error("Repay error:", error);
  };

  const mapDailyToPaymentStats = (
    reports: DailyOrderReport[]
  ): PaymentStatistic[] => {
    return reports.map((item) => ({
      method: item.paymentMethod,
      successful: item.totalOrders - item.totalFail,
      pending: 0,
      failed: item.totalFail,
      revenue: Number(item.totalRevenue), // Thêm dòng này
      total: item.totalOrders,
    }));
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        const stats = await paymentMethodsApi.getDailyOrderReport(startDate);
        console.log("startDate", startDate, "endDate", endDate);
        console.log("stats.data", stats.data);
        console.log("paymentStatistics", paymentStatistics);
        setPaymentStatistics(mapDailyToPaymentStats(stats.data));
      } catch (error) {
        console.error("Error fetching payment stats:", error);
      }
    };
    if (startDate) {
      fetchData();
    }
  }, [startDate]);

  useEffect(() => {
    if (startDate) setSelectedDate(startDate);
  }, [startDate]);

  useEffect(() => {
    async function fetchPaymentMethods() {
      try {
        const methods = await paymentMethodsApi.getAll();
        console.log("API /payment-methods result:", methods);
        setTotalPaymentMethods(methods.length);
        setPaymentMethodList(methods.map((m) => ({ id: m.id, name: m.name })));
      } catch {
        setTotalPaymentMethods(0);
        setPaymentMethodList([]);
      }
    }
    fetchPaymentMethods();
  }, []);
  console.log("paymentMethodList for filter", paymentMethodList);
  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500/3 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-500/3 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-purple-500/3 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <main className="relative container mx-auto p-6 space-y-8" role="main">
        <h1 className="sr-only">Payment Management Dashboard</h1>

        <section className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-blue-500/30 shadow-2xl shadow-blue-500/10 backdrop-blur-2xl animate-fade-in-up">
          <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/15 via-transparent to-indigo-500/8 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />
          <div className="relative p-8 md:p-12 group">
            <PaymentHeader
              statistics={{
                ...statistics,
                totalPaymentMethods,
              }}
              onRefresh={refreshOrders}
              loading={loading}
              formatCurrency={formatCurrency}
            />
          </div>
        </section>

        {/* DatePicker và Chart tách riêng phía dưới header */}
        <div className="flex flex-col md:flex-row md:items-center gap-4 mt-6">
          <label className="font-medium text-lg text-white flex items-center gap-2">
            <span>Chọn ngày:</span>
            <input
              type="date"
              className="bg-gray-800 text-white rounded px-3 py-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={new Date().toISOString().slice(0, 10)}
            />
          </label>
        </div>
        {/* <PaymentMethodRevenueChart selectedDate={selectedDate} />

        <div className="mb-4">
          <PaymentStatisticsSummary />
        </div> */}

        {/* Cards section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <DailyRevenueCard orders={orders} />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1">
            <OrderAdvancedFilters
              filters={{
                search: searchTerm,
                status: statusFilter,
                paymentMethod: paymentMethodFilter,
                startDate,
                endDate,
              }}
              onFilterChange={(filters: OrderFilterValues) => {
                setSearchTerm(filters.search || "");
                setStatusFilter((filters.status as any) || "all");
                setDateFilter(filters.startDate || "", filters.endDate || "");
                setPaymentMethodFilter(filters.paymentMethod || "");
              }}
              paymentMethods={paymentMethodList}
              statusList={statusList}
            />
          </div>
          <div className="flex-shrink-0">
            <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
          </div>
        </div>

        {orders.length > 0 && (
          <div className="flex flex-col gap-2 animate-slide-up animation-delay-800">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-400" />
                <span className="text-gray-400">
                  Showing{" "}
                  <span className="text-blue-400 font-bold">
                    {orders.length}
                  </span>{" "}
                  of <span className="text-white font-bold">{totalItems}</span>{" "}
                  payments
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">
                  Page {currentPage} of {totalPages}
                </span>
              </div>
            </div>
          </div>
        )}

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
                  onRepay={handleRepayOrder}
                  formatCurrency={formatCurrency}
                  formatDate={formatDate}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSortChange={setSorting}
                  onCancel={handleCancelOrder}
                />
              )}

              {totalPages > 1 && (
                <div className="flex justify-center">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    itemsPerPage={itemsPerPage}
                    onItemsPerPageChange={setItemsPerPage}
                    totalItems={totalItems}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </main>

      <OrderDetailModal
        isOpen={showOrderDetail}
        order={selectedOrder}
        onClose={closeOrderDetail}
        onRepayOrder={handleRepayOrder}
        getStatusColor={getStatusColor}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
      />

      <OrderCancelModal
        open={!!cancelModalOrder}
        order={cancelModalOrder}
        onCancel={closeCancelModal}
        onConfirm={confirmCancelOrder}
        loading={adminCancelOrderMutation.isPending}
      />

      <RepayOrderModal
        isOpen={showRepayModal}
        order={repayModalOrder}
        onClose={closeRepayModal}
        onSuccess={handleRepaySuccess}
        onError={handleRepayError}
      />
    </div>
  );
};

export default PaymentManagement;
