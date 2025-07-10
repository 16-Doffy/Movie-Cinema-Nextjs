"use client";

import React from "react";
import {
  useProductManagement,
  useProductMutations,
} from "@/hooks/features/use-admin-products";
import { Product } from "@/api/modules/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

import { Pagination } from "@/components/ui/pagination";
import Spinner from "@/components/ui/Spinner";
import Modal from "@/components/ui/Modal";
import Alert from "@/components/ui/Alert";
import { ProductForm } from "./ProductForm";
import { ProductDeleteModal } from "./ProductDeleteModal";
import { ProductStatsCards } from "./ProductStatsCards";
import {
  Search,
  Plus,
  Filter,
  Edit2,
  Trash2,
  RotateCcw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RefreshCw,
} from "lucide-react";

interface TableHeaderProps {
  label: string;
  sortKey: string;
  currentSort: string;
  currentOrder: "ASC" | "DESC";
  onSort: (sortBy: string, sortOrder: "ASC" | "DESC") => void;
}

const TableHeader: React.FC<TableHeaderProps> = ({
  label,
  sortKey,
  currentSort,
  currentOrder,
  onSort,
}) => {
  const isActive = currentSort === sortKey;

  const handleSort = () => {
    if (isActive) {
      onSort(sortKey, currentOrder === "ASC" ? "DESC" : "ASC");
    } else {
      onSort(sortKey, "ASC");
    }
  };

  return (
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 transition-colors">
      <div className="flex items-center space-x-1" onClick={handleSort}>
        <span>{label}</span>
        {isActive ? (
          currentOrder === "ASC" ? (
            <ArrowUp className="h-4 w-4" />
          ) : (
            <ArrowDown className="h-4 w-4" />
          )
        ) : (
          <ArrowUpDown className="h-4 w-4 text-gray-400" />
        )}
      </div>
    </th>
  );
};

export function ProductManagement() {
  const {
    products,
    loading,
    error,
    searchTerm,
    categoryFilter,
    typeFilter,
    statusFilter,
    currentPage,
    itemsPerPage,
    totalPages,
    totalItems,
    selectedProduct,
    showCreateModal,
    showEditModal,
    showDeleteModal,
    sortBy,
    sortOrder,
    statistics,
    actions: {
      setSearchTerm,
      setCategoryFilter,
      setTypeFilter,
      setStatusFilter,
      setCurrentPage,
      setItemsPerPage,
      setSorting,
      clearFilters,
      showCreateProductModal,
      hideCreateProductModal,
      showEditProductModal,
      hideEditProductModal,
      showDeleteProductModal,
      hideDeleteProductModal,
      refreshProducts,
    },
  } = useProductManagement();

  const {
    createProduct,
    updateProduct,
    deleteProduct,
    softDeleteProduct,
    restoreProduct,
    isCreating,
    isUpdating,
    isDeleting,
    isSoftDeleting,
    isRestoring,
  } = useProductMutations();

  // Get unique categories for filter dropdown
  const uniqueCategories = Array.from(
    new Set(products.map((product) => product.category).filter(Boolean))
  ).sort();

  const handleCreateProduct = async (data: any) => {
    try {
      await createProduct(data);
      hideCreateProductModal();
      refreshProducts();
    } catch (error) {
      console.error("Failed to create product:", error);
    }
  };

  const handleUpdateProduct = async (data: any) => {
    if (!selectedProduct) return;

    try {
      await updateProduct({ id: selectedProduct.id, data });
      hideEditProductModal();
      refreshProducts();
    } catch (error) {
      console.error("Failed to update product:", error);
    }
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;

    try {
      if (selectedProduct.is_deleted) {
        await deleteProduct(selectedProduct.id);
      } else {
        await softDeleteProduct(selectedProduct.id);
      }
      hideDeleteProductModal();
      refreshProducts();
    } catch (error) {
      console.error("Failed to delete product:", error);
    }
  };

  const handleRestoreProduct = async (product: Product) => {
    try {
      await restoreProduct(product.id);
      refreshProducts();
    } catch (error) {
      console.error("Failed to restore product:", error);
    }
  };

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(parseFloat(price));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "food":
        return "bg-orange-100 text-orange-800";
      case "drink":
        return "bg-blue-100 text-blue-800";
      case "combo":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (isDeleted: boolean) => {
    return isDeleted
      ? "bg-red-100 text-red-800"
      : "bg-green-100 text-green-800";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your food and beverage products
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={refreshProducts}
            disabled={loading}
            className="flex items-center space-x-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
          <Button
            onClick={showCreateProductModal}
            className="flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <ProductStatsCards statistics={statistics} />

      {/* Filters */}
      <Card className="p-6">
        <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="w-48">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {uniqueCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="w-32">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="food">Food</option>
              <option value="drink">Drink</option>
              <option value="combo">Combo</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="w-32">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="deleted">Deleted</option>
            </select>
          </div>

          {/* Items per page */}
          <div className="w-24">
            <select
              value={itemsPerPage.toString()}
              onChange={(e) => setItemsPerPage(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
            </select>
          </div>

          {/* Clear Filters */}
          <Button
            variant="outline"
            onClick={clearFilters}
            className="flex items-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Clear</span>
          </Button>
        </div>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert type="error" title="Error">
          {error}
        </Alert>
      )}

      {/* Products Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <TableHeader
                  label="ID"
                  sortKey="product.id"
                  currentSort={sortBy}
                  currentOrder={sortOrder}
                  onSort={setSorting}
                />
                <TableHeader
                  label="Name"
                  sortKey="product.name"
                  currentSort={sortBy}
                  currentOrder={sortOrder}
                  onSort={setSorting}
                />
                <TableHeader
                  label="Category"
                  sortKey="product.category"
                  currentSort={sortBy}
                  currentOrder={sortOrder}
                  onSort={setSorting}
                />
                <TableHeader
                  label="Type"
                  sortKey="product.type"
                  currentSort={sortBy}
                  currentOrder={sortOrder}
                  onSort={setSorting}
                />
                <TableHeader
                  label="Price"
                  sortKey="product.price"
                  currentSort={sortBy}
                  currentOrder={sortOrder}
                  onSort={setSorting}
                />
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Discount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading && products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <Spinner className="mx-auto" />
                    <p className="mt-2 text-sm text-gray-500">
                      Loading products...
                    </p>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <p className="text-sm text-gray-500">No products found</p>
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {product.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {product.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={getTypeColor(product.type)}>
                        {product.type}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.type?.toLowerCase() === "combo" ? (
                        product.discount !== null &&
                        product.discount !== undefined &&
                        product.discount > 0 ? (
                          <span className="text-green-600 font-medium">
                            {product.discount}%
                          </span>
                        ) : (
                          <span className="text-gray-500">0%</span>
                        )
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge className={getStatusColor(product.is_deleted)}>
                        {product.is_deleted ? "Deleted" : "Active"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {!product.is_deleted ? (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => showEditProductModal(product)}
                              disabled={isUpdating}
                              className="flex items-center space-x-1"
                            >
                              <Edit2 className="h-3 w-3" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => showDeleteProductModal(product)}
                              disabled={isSoftDeleting}
                              className="flex items-center space-x-1 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Delete</span>
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRestoreProduct(product)}
                              disabled={isRestoring}
                              className="flex items-center space-x-1 text-green-600 hover:text-green-700"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Restore</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => showDeleteProductModal(product)}
                              disabled={isDeleting}
                              className="flex items-center space-x-1 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Delete Forever</span>
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, totalItems)} of{" "}
                {totalItems} results
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={hideCreateProductModal}
        title="Create New Product"
        size="lg"
      >
        <ProductForm
          onSubmit={handleCreateProduct}
          onCancel={hideCreateProductModal}
          isSubmitting={isCreating}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={hideEditProductModal}
        title="Edit Product"
        size="lg"
      >
        {selectedProduct && (
          <ProductForm
            product={selectedProduct}
            onSubmit={handleUpdateProduct}
            onCancel={hideEditProductModal}
            isSubmitting={isUpdating}
          />
        )}
      </Modal>

      {/* Delete Modal */}
      <ProductDeleteModal
        isOpen={showDeleteModal}
        onClose={hideDeleteProductModal}
        onConfirm={handleDeleteProduct}
        product={selectedProduct}
        isDeleting={isSoftDeleting || isDeleting}
      />
    </div>
  );
}
