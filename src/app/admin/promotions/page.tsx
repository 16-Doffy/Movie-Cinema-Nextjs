"use client";

import { useState, useMemo } from "react";
import Cookies from "js-cookie";
import { Promotion } from "../../../api/types"; // Use only this import
import Modal from "../../../components/promotion/PromotionModal";
import PromotionForm from "../../../components/promotion/PromotionForm";
import PromotionFilters from "../../../components/promotion/PromotionFilters";
import PromotionsGrid from "../../../components/promotion/PromotionsGrid";
import { Pagination } from "../../../components/ui/pagination";
import { Tag, Plus } from "lucide-react";
import { usePromotions } from "../../../hooks/features/usePromotions";
import { promotionsApi } from "../../../api/modules/promotions";

export default function PromotionsManagementPage() {
  // Get accessToken from cookies
  const accessToken = Cookies.get("accessToken") ?? "";

  // Pass accessToken to usePromotions
  const { promotions, loading, error, refetch } = usePromotions(accessToken);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(
    null
  );

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [showAllPromos, setShowAllPromos] = useState(false);
  const today = new Date().toISOString().split("T")[0];
  const sixMonthsFromNow = new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const [startDateFilter, setStartDateFilter] = useState(today);
  const [endDateFilter, setEndDateFilter] = useState(sixMonthsFromNow);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Loading states for actions
  const [actionLoading, setActionLoading] = useState<{
    create: boolean;
    update: boolean;
    delete: string | null; // ID of item being deleted
  }>({
    create: false,
    update: false,
    delete: null,
  });

  /**
   * Filtered promotions based on search and date filters
   */
  /**
   * Fixed filtering logic for promotions
   * This will show all promotions that are active or overlap with the date range
   */
  const filteredPromotions = useMemo(() => {
    return promotions.filter((promotion) => {
      const matchesSearch =
        promotion.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        promotion.detail.toLowerCase().includes(searchTerm.toLowerCase());

      // If showing all promos, skip date filtering
      if (showAllPromos) {
        return matchesSearch;
      }

      const promotionStartDate = new Date(promotion.start_time);
      const promotionEndDate = new Date(promotion.end_time);
      const filterStartDate = new Date(startDateFilter);
      const filterEndDate = new Date(endDateFilter);

      const matchesDateRange =
        promotionStartDate <= filterEndDate &&
        promotionEndDate >= filterStartDate;

      return matchesSearch && matchesDateRange;
    });
  }, [promotions, searchTerm, showAllPromos, startDateFilter, endDateFilter]);

  /**
   * Paginated promotions for current page
   */
  const paginatedPromotions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredPromotions.slice(startIndex, endIndex);
  }, [filteredPromotions, currentPage, itemsPerPage]);

  /**
   * Calculate total pages
   */
  const totalPages = Math.ceil(filteredPromotions.length / itemsPerPage);

  /**
   * Handle editing a promotion
   */
  const handleEdit = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    setIsModalOpen(true);
  };

  /**
   * Handle deleting a promotion
   */
  const handleDelete = async (promotionId: string) => {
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
  };

  /**
   * Handle form submission for create/update
   */
  const handleSubmit = async (formData: Promotion) => {
    if (!accessToken) {
      alert("Authentication token not found. Please login again.");
      return;
    }

    const isEditing = !!editingPromotion;
    const loadingKey = isEditing ? "update" : "create";

    setActionLoading((prev) => ({ ...prev, [loadingKey]: true }));

    try {
      if (isEditing && formData.id) {
        // For update, exclude id from the data sent to API
        const { id, ...updateData } = formData;
        await promotionsApi.update(id.toString(), updateData, accessToken);
      } else {
        // For create, exclude id from the data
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
      setActionLoading((prev) => ({ ...prev, [loadingKey]: false }));
    }
  };

  /**
   * Handle creating new promotion
   */
  const handleCreateNew = () => {
    setEditingPromotion(null);
    setIsModalOpen(true);
  };

  /**
   * Handle closing modal
   */
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPromotion(null);
  };

  /**
   * Reset all filters to default values
   */
  const handleResetFilters = () => {
    setStartDateFilter(today);
    setEndDateFilter(sixMonthsFromNow);
    setSearchTerm("");
    setShowAllPromos(false);
    setCurrentPage(1);
  };

  /**
   * Handle page change
   */
  const handlePageChange = (page: number) => {
    // Add boundary checks
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      // Scroll to top when page changes
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  /**
   * Handle items per page change
   */
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  /**
   * Handle show all promos toggle
   */
  const handleShowAllPromosChange = (value: boolean) => {
    setShowAllPromos(value);
    setCurrentPage(1); // Reset to first page when toggling show all
  };

  /**
   * Safe page calculation to prevent out of bounds
   */
  const safePage = Math.min(currentPage, Math.max(1, totalPages));
  if (safePage !== currentPage && totalPages > 0) {
    setCurrentPage(safePage);
  }

  /**
   * Check if any filters are currently active
   */
  const isFiltersActive =
    searchTerm ||
    (!showAllPromos &&
      (startDateFilter !== today || endDateFilter !== sixMonthsFromNow)) ||
    showAllPromos;

  /**
   * Render promotions grid or empty state
   */
  const renderPromotionsContent = () => {
    if (filteredPromotions.length > 0) {
      return (
        <>
          <PromotionsGrid
            promotions={paginatedPromotions}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredPromotions.length}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          )}
        </>
      );
    }

    // Empty state
    return (
      <div className="glass-effect rounded-xl p-12 text-center animate-fade-in">
        <Tag className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-medium text-foreground mb-2">
          {isFiltersActive ? "No promotions found" : "No promotions yet"}
        </h3>
        <p className="text-muted-foreground mb-6">
          {isFiltersActive
            ? "Try adjusting your search terms or filters"
            : "Create your first promotion to get started"}
        </p>
        {!isFiltersActive && (
          <button
            onClick={handleCreateNew}
            disabled={actionLoading.create}
            className="bg-primary text-white px-6 py-3 rounded-lg hover:opacity-90 transition-all duration-300 hover-lift font-semibold flex items-center space-x-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>
              {actionLoading.create ? "Creating..." : "Create Promotion"}
            </span>
          </button>
        )}
      </div>
    );
  };

  /**
   * Render loading skeleton
   */
  const renderLoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map(() => {
        const key = crypto.randomUUID();
        return (
          <div
            key={key}
            className="glass-effect rounded-xl p-6 animate-shimmer"
          >
            <div className="space-y-4">
              <div className="h-6 bg-muted rounded animate-pulse"></div>
              <div className="h-4 bg-muted rounded animate-pulse"></div>
              <div className="h-4 bg-muted rounded animate-pulse w-3/4"></div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-bubble-pattern animate-bubble-shift opacity-40"></div>
      <div className="absolute inset-0 bg-stars-pattern animate-pulse-slow opacity-20"></div>

      <div className="relative z-10 p-8 space-y-8">
        {/* Header section */}
        <div className="glass-effect-ultra rounded-2xl p-4 sm:p-6 lg:p-8 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
                Promotions Management
              </h1>
              <p className="text-muted-foreground text-base sm:text-lg hidden sm:block">
                Manage promotional campaigns, discounts, and special offers
              </p>
              {filteredPromotions.length > 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  {filteredPromotions.length} promotion
                  {filteredPromotions.length !== 1 ? "s" : ""} found
                </p>
              )}
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4 self-end sm:self-auto">
              <button
                onClick={handleCreateNew}
                disabled={actionLoading.create}
                className="bg-primary text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:opacity-90 transition-all duration-300 hover-lift font-semibold flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">
                  {actionLoading.create ? "Creating..." : "Create Promotion"}
                </span>
                <span className="sm:hidden">
                  {actionLoading.create ? "..." : "Create"}
                </span>
              </button>
              <div className="animate-float hidden sm:block">
                <Tag className="w-12 h-12 sm:w-16 sm:h-16 text-primary opacity-80" />
              </div>
            </div>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative animate-fade-in"
            role="alert"
          >
            <strong className="font-bold">Error:</strong>
            <span className="block sm:inline ml-2">
              {error || "Failed to load promotions."}
            </span>
          </div>
        )}

        {/* Filters */}
        <PromotionFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          startDateFilter={startDateFilter}
          onStartDateChange={setStartDateFilter}
          endDateFilter={endDateFilter}
          onEndDateChange={setEndDateFilter}
          onResetFilters={handleResetFilters}
          showAllPromos={showAllPromos}
          onShowAllPromosChange={handleShowAllPromosChange}
        />

        {/* Main content */}
        <div className="space-y-6">
          {loading ? renderLoadingSkeleton() : renderPromotionsContent()}
        </div>

        {/* Modal for create/edit */}
        <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
          <PromotionForm
            initialData={editingPromotion || undefined}
            onSubmit={handleSubmit}
            onCancel={handleCloseModal}
            maxHeight="60vh"
          />
        </Modal>
      </div>
    </div>
  );
}
