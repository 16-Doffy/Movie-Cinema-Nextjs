import React from "react";
import { PromotionMeta } from "../../hooks/features/usePromotions";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  currentTake: number;
  total: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (take: number) => void;
  loading?: boolean;
  className?: string;
  meta?: PromotionMeta;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  currentTake,
  total,
  onPageChange,
  onItemsPerPageChange,
  loading = false,
  className = "",
  meta,
}) => {
  const pageOptions = [5, 10, 20, 50, 100];

  // Ưu tiên lấy dữ liệu từ meta nếu có
  const safeCurrentPage = meta?.page ?? currentPage ?? 1;
  const safeTotalPages = meta?.totalPages ?? totalPages ?? 1;
  const safeCurrentTake = meta?.pageSize ?? currentTake ?? 10;
  const safeTotal = meta?.total ?? total ?? 0;

  // Tính toán các trang hiển thị
  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    if (safeTotalPages <= 1) return [];

    for (
      let i = Math.max(2, safeCurrentPage - delta);
      i <= Math.min(safeTotalPages - 1, safeCurrentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (safeCurrentPage - delta > 2) {
      rangeWithDots.push(1, "...");
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (safeCurrentPage + delta < safeTotalPages - 1) {
      rangeWithDots.push("...", safeTotalPages);
    } else if (safeTotalPages > 1) {
      rangeWithDots.push(safeTotalPages);
    }

    return rangeWithDots;
  };

  const visiblePages = getVisiblePages();

  const startItem = (safeCurrentPage - 1) * safeCurrentTake + 1;
  const endItem = Math.min(safeCurrentPage * safeCurrentTake, safeTotal);

  return (
    <div className={`relative ${className}`}>
      {/* Background đồng bộ với page.tsx */}
      <div className="absolute inset-0 bg-bubble-pattern animate-bubble-shift opacity-40 pointer-events-none rounded-xl"></div>
      <div className="absolute inset-0 bg-stars-pattern animate-pulse-slow opacity-20 pointer-events-none rounded-xl"></div>

      <div className="relative z-10 p-6">
        {/* Thông tin tổng quan - 3 sections trong cùng 1 hàng */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-4 mb-6">
          {/* Section 1: Chọn số lượng hiển thị */}
          <div className="flex items-center gap-3 bg-white px-3 py-1 rounded-full shadow-sm">
            <span className="text-sm font-medium text-gray-700">Show</span>
            <div className="relative">
              <select
                value={safeCurrentTake}
                onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                disabled={loading}
                className="appearance-none bg-gradient-to-r from-red-50 to-gray-50 border-2 border-red-200 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md transition-all duration-200 hover:border-red-300"
              >
                {pageOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <svg
                  className="w-4 h-4 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Section 2: Pagination buttons */}
          {safeTotalPages > 1 && (
            <div className="flex items-center gap-2 bg-gradient-to-r from-red-50 to-gray-50 p-2 rounded-xl shadow-sm border border-red-200">
              {/* Previous */}
              <button
                onClick={() => onPageChange(safeCurrentPage - 1)}
                disabled={safeCurrentPage === 1 || loading}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-gradient-to-r hover:from-red-50 hover:to-gray-50 hover:border-red-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              {/* Page numbers */}
              <div className="flex gap-1">
                {visiblePages.map((page, index) => {
                  let buttonClass = "";
                  if (page === safeCurrentPage) {
                    buttonClass =
                      "bg-gradient-to-r from-red-500 to-gray-700 text-white shadow-lg scale-105 border-0";
                  } else if (page === "...") {
                    buttonClass =
                      "cursor-default text-red-300 bg-white border border-red-100";
                  } else {
                    buttonClass =
                      "text-red-700 bg-white border border-red-200 hover:bg-gradient-to-r hover:from-red-50 hover:to-gray-50 hover:border-red-400 hover:shadow-md hover:scale-105 disabled:opacity-50";
                  }
                  return (
                    <button
                      key={index}
                      onClick={() =>
                        typeof page === "number" && onPageChange(page)
                      }
                      disabled={page === "..." || loading}
                      className={`min-w-[40px] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 shadow-sm ${buttonClass}`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              {/* Next */}
              <button
                onClick={() => onPageChange(safeCurrentPage + 1)}
                disabled={safeCurrentPage === safeTotalPages || loading}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-gradient-to-r hover:from-red-50 hover:to-gray-50 hover:border-red-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          )}

          {/* Section 3: Thông tin trang hiện tại - Ẩn trên mobile */}
          <div className="hidden lg:flex items-center">
            <div className="text-sm font-medium text-gray-700 px-4 py-2 rounded-full shadow-sm border border-red-200 bg-white">
              Showing{" "}
              <span className="text-red-600 font-semibold">{startItem}</span> to{" "}
              <span className="text-red-600 font-semibold">{endItem}</span> of{" "}
              <span className="text-gray-700 font-semibold">{safeTotal}</span>{" "}
              entries
            </div>
          </div>
        </div>

        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-xl flex items-center justify-center">
            <div className="flex items-center gap-2 text-red-600">
              <svg
                className="w-5 h-5 animate-spin"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span className="text-sm font-medium">Loading...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pagination;
