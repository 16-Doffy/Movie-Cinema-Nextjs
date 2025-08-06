"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import Cookies from "js-cookie";
import { Promotion } from "../../../api/types";

// Type for API submission (without promotionType)
type PromotionSubmitData = Omit<Promotion, "promotionType">;
import Modal from "../../../components/promotion/PromotionModal";
import PromotionForm from "../../../components/promotion/PromotionForm";
import PromotionFilters from "../../../components/promotion/PromotionFilters";
import { PromotionHeader } from "../../../components/promotion/PromotionHeader";
import { PromotionContent } from "../../../components/promotion/PromotionContent";
import Pagination from "../../../components/promotion/Pagination";
import { ErrorAlert } from "../../../components/ui/ErrorAlert";
import {
  usePromotions,
  PromotionFilters as FilterType,
} from "../../../hooks/features/usePromotions";
import { promotionsApi } from "../../../api/modules/promotions";

export default function PromotionsManagementPage() {
  const accessToken = Cookies.get("accessToken") ?? "";
  const [filters, setFilters] = useState<FilterType>({
    page: 1,
    take: 10,
    search: "",
    sortBy: "promotion.start_time",
    sortOrder: "ASC" as const,
    is_active: true,
    endTime: null,
    startTime: null,
    promotion_type_id: null,
    exchangeTo: null,
    exchangeFrom: null,
    exchange: null,
  });

  const {
    promotions,
    total,
    totalPages,
    currentPage,
    currentTake,
    loading,
    error,
    refetch,
    meta,
  } = usePromotions(accessToken, filters);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(
    null
  );
  const [actionLoading, setActionLoading] = useState<{
    create: boolean;
    update: boolean;
    delete: string | null;
    restore: string | null;
  }>({
    create: false,
    update: false,
    delete: null,
    restore: null,
  });

  const updateFilters = useCallback((newFilters: Partial<FilterType>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  // Add debounced search to avoid too many API calls
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSearchChange = useCallback(
    (value: string) => {
      // Clear previous timeout
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      // Debounce search by 500ms
      searchTimeoutRef.current = setTimeout(() => {
        updateFilters({ search: value, page: 1 });
      }, 500);
    },
    [updateFilters]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const handlePageChange = useCallback(
    (page: number) => {
      updateFilters({ page });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [updateFilters]
  );

  const handleItemsPerPageChange = useCallback(
    (take: number) => {
      updateFilters({ take, page: 1 });
    },
    [updateFilters]
  );

  const handleStartDateChange = useCallback(
    (value: string | null) => {
      updateFilters({ startTime: value, page: 1 });
    },
    [updateFilters]
  );

  const handleEndDateChange = useCallback(
    (value: string | null) => {
      updateFilters({ endTime: value, page: 1 });
    },
    [updateFilters]
  );

  const handleIsActiveChange = useCallback(
    (value: boolean | null) => {
      updateFilters({ is_active: value, page: 1 });
    },
    [updateFilters]
  );

  const handlePromotionTypeChange = useCallback(
    (value: number | null) => {
      updateFilters({ promotion_type_id: value, page: 1 });
    },
    [updateFilters]
  );

  const handleSortByChange = useCallback(
    (value: string) => {
      updateFilters({ sortBy: value, page: 1 });
    },
    [updateFilters]
  );

  const handleSortOrderChange = useCallback(
    (value: "ASC" | "DESC") => {
      updateFilters({ sortOrder: value, page: 1 });
    },
    [updateFilters]
  );

  const handleExchangeChange = useCallback(
    (value: string) => {
      updateFilters({ exchange: value ? Number(value) : null, page: 1 });
    },
    [updateFilters]
  );

  const handleExchangeFromChange = useCallback(
    (value: string) => {
      updateFilters({ exchangeFrom: value ? Number(value) : null, page: 1 });
    },
    [updateFilters]
  );

  const handleExchangeToChange = useCallback(
    (value: string) => {
      updateFilters({ exchangeTo: value ? Number(value) : null, page: 1 });
    },
    [updateFilters]
  );

  const handleResetFilters = useCallback(() => {
    const defaultFilters: FilterType = {
      page: 1,
      take: 10,
      search: "",
      sortBy: "promotion.start_time",
      sortOrder: "DESC",
      is_active: null,
      endTime: null,
      startTime: null,
      promotion_type_id: null,
      exchangeTo: null,
      exchangeFrom: null,
      exchange: null,
    };
    setFilters(defaultFilters);
  }, []);

  const handleEdit = useCallback((promotion: Promotion) => {
    const value = {
      ...promotion,
      discount: promotion.discount.toString().split(".")[0],
    };
    setEditingPromotion(value);
    setIsModalOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (promotionId: string) => {
      if (!window.confirm("Are you sure you want to delete this promotion?")) {
        return;
      }
      if (!accessToken) {
        alert("Authentication token not found. Please login again.");
        return;
      }
      setActionLoading((prev) => ({ ...prev, delete: promotionId }));
      try {
        await promotionsApi.delete(promotionId, accessToken);
        await refetch();
        alert("Promotion deleted successfully");
      } catch (error) {
        console.error("Delete promotion error:", error);
        alert(`Error deleting promotion: ${(error as Error).message}`);
      } finally {
        setActionLoading((prev) => ({ ...prev, delete: null }));
      }
    },
    [accessToken, refetch]
  );

  const handleRestore = useCallback(
    async (promotionId: string) => {
      if (!window.confirm("Are you sure you want to restore this promotion?")) {
        return;
      }
      if (!accessToken) {
        alert("Authentication token not found. Please login again.");
        return;
      }
      setActionLoading((prev) => ({ ...prev, restore: promotionId }));
      try {
        await promotionsApi.restore(promotionId, accessToken);
        await refetch();
        alert("Promotion restored successfully");
      } catch (error) {
        console.error("Restore promotion error:", error);
        alert(`Error restoring promotion: ${(error as Error).message}`);
      } finally {
        setActionLoading((prev) => ({ ...prev, restore: null }));
      }
    },
    [accessToken, refetch]
  );

  const handleSubmit = useCallback(
    async (formData: PromotionSubmitData) => {
      if (!accessToken) {
        alert("Authentication token not found. Please login again.");
        return;
      }

      const isEditing = !!editingPromotion;
      if (isEditing) {
        setActionLoading((prev) => ({ ...prev, update: true }));
      } else {
        setActionLoading((prev) => ({ ...prev, create: true }));
      }
      try {
        if (isEditing && formData.id) {
          const { id, ...updateData } = formData;
          await promotionsApi.update(id.toString(), updateData, accessToken);
        } else {
          const { id, ...createData } = formData;
          await promotionsApi.create(
            createData as Omit<Promotion, "id">,
            accessToken
          );
        }
        await refetch();
        alert(`Promotion ${isEditing ? "updated" : "created"} successfully`);
        handleCloseModal();
      } catch (error) {
        console.error(
          `${isEditing ? "Update" : "Create"} promotion error:`,
          error
        );
        alert(
          `Error ${isEditing ? "updating" : "creating"} promotion: ${
            (error as Error).message
          }`
        );
      } finally {
        if (isEditing) {
          setActionLoading((prev) => ({ ...prev, update: false }));
        } else {
          setActionLoading((prev) => ({ ...prev, create: false }));
        }
      }
    },
    [accessToken, editingPromotion, refetch]
  );

  const handleCreateNew = useCallback(() => {
    setEditingPromotion(null);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingPromotion(null);
  }, []);

  // Memoize filter check for performance
  const isFiltersActive = useMemo(() => {
    return !!(
      filters.search ||
      filters.is_active !== null ||
      filters.promotion_type_id !== null ||
      filters.exchange ||
      filters.exchangeFrom ||
      filters.exchangeTo
    );
  }, [filters]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 bg-bubble-pattern animate-bubble-shift opacity-40"></div>
      <div className="absolute inset-0 bg-stars-pattern animate-pulse-slow opacity-20"></div>

      <div className="relative z-10 p-8 space-y-8">
        {/* Header - now with meta object support */}
        <PromotionHeader
          onCreateNew={handleCreateNew}
          isCreating={actionLoading.create}
          meta={meta}
        />

        {/* Error Alert */}
        {error && <ErrorAlert error={error || "Failed to load promotions."} />}

        {/* Filters */}
        <PromotionFilters
          searchTerm={filters.search || ""}
          onSearchChange={handleSearchChange}
          startDateFilter={filters.startTime ?? null}
          onStartDateChange={handleStartDateChange}
          endDateFilter={filters.endTime ?? null}
          onEndDateChange={handleEndDateChange}
          onResetFilters={handleResetFilters}
          isActive={filters.is_active ?? null}
          onIsActiveChange={handleIsActiveChange}
          promotionType={filters.promotion_type_id ?? null}
          onPromotionTypeChange={handlePromotionTypeChange}
          sortBy={filters.sortBy || "promotion.start_time"}
          onSortByChange={handleSortByChange}
          sortOrder={filters.sortOrder || "DESC"}
          onSortOrderChange={handleSortOrderChange}
          exchangeTo={filters.exchangeTo ? Number(filters.exchangeTo) : null}
          onExchangeToChange={handleExchangeToChange}
          exchangeFrom={
            filters.exchangeFrom ? Number(filters.exchangeFrom) : null
          }
          onExchangeFromChange={handleExchangeFromChange}
          exchange={filters.exchange ? Number(filters.exchange) : null}
          onExchangeChange={handleExchangeChange}
        />

        {/* Content and Pagination */}
        <div className="space-y-6">
          {/* Promotions Content */}
          <PromotionContent
            promotions={promotions}
            loading={loading}
            isFiltersActive={isFiltersActive}
            totalPages={totalPages}
            currentPage={currentPage}
            total={total}
            currentTake={currentTake}
            actionLoading={actionLoading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onRestore={handleRestore}
            onPageChange={handlePageChange}
            onItemsPerPageChange={handleItemsPerPageChange}
            onCreateNew={handleCreateNew}
          />

          {/* Enhanced Pagination Component with Meta Information */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            currentTake={currentTake}
            total={total}
            onPageChange={handlePageChange}
            onItemsPerPageChange={handleItemsPerPageChange}
            loading={loading}
            className="mb-8"
            meta={meta}
          />
        </div>

        {/* Modal */}
        <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
          <PromotionForm
            initialData={editingPromotion || undefined}
            onSubmit={handleSubmit}
            onCancel={handleCloseModal}
            maxHeight="60vh"
            loading={actionLoading.create || actionLoading.update}
          />
        </Modal>
      </div>
    </div>
  );
}
