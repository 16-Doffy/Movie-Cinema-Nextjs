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
    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider cursor-pointer hover:text-amber-400 transition-colors">
      <div className="flex items-center space-x-1" onClick={handleSort}>
        <span>{label}</span>
        {isActive ? (
          currentOrder === "ASC" ? (
            <ArrowUp className="h-4 w-4 text-amber-400" />
          ) : (
            <ArrowDown className="h-4 w-4 text-amber-400" />
          )
        ) : (
          <ArrowUpDown className="h-4 w-4 text-slate-500" />
        )}
      </div>
    </th>
  );
};

export function ProductManagement() {
  // ...existing hooks and handlers...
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
        return "bg-gradient-to-r from-orange-900/80 to-orange-800/80 text-orange-300 border border-orange-700";
      case "drink":
        return "bg-gradient-to-r from-blue-900/80 to-blue-800/80 text-blue-300 border border-blue-700";
      case "combo":
        return "bg-gradient-to-r from-purple-900/80 to-purple-800/80 text-purple-300 border border-purple-700";
      default:
        return "bg-gradient-to-r from-slate-700 to-slate-600 text-slate-300 border border-slate-600";
    }
  };

  const getStatusColor = (isDeleted: boolean) => {
    return isDeleted
      ? "bg-gradient-to-r from-rose-900/80 to-rose-800/80 text-rose-300 border border-rose-700"
      : "bg-gradient-to-r from-emerald-900/80 to-emerald-800/80 text-emerald-300 border border-emerald-700";
  };

  return (
    <div className="min-h-screen ">
      <div className="container mx-auto px-4 py-8 space-y-8 p-6">
        {/* Header */}
        <div>
          {/* Header */}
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
                  <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 group-hover:scale-105 transition-transform duration-500">
                    Product Managemnet{" "}
                  </h1>
                  <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 group-hover:text-foreground/80 transition-colors duration-300">
                    Manage your food and beverage products
                  </p>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      onClick={refreshProducts}
                      disabled={loading}
                      className="flex items-center space-x-2 border-slate-600  hover:bg-slate-700 bg-slate-800/50 rounded-xl px-4 py-2"
                    >
                      <RefreshCw
                        className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                      />
                      <span>Refresh</span>
                    </Button>
                    <Button
                      onClick={showCreateProductModal}
                      className="flex items-center space-x-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-xl rounded-xl px-6 py-2"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Product</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <ProductStatsCards statistics={statistics} />

        {/* Filters */}
        <Card className="shadow-xl bg-slate-800/80 backdrop-blur-sm border border-slate-700">
          <div className="p-6">
            <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2  h-5 w-5" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 border-2 border-slate-600 focus:border-amber-500 focus:ring-amber-200/20 rounded-xl py-3 bg-slate-700/50  "
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="flex space-x-3">
                {/* Category Filter */}
                <label htmlFor="categoryFilter" className="sr-only">
                  Category Filter
                </label>
                <select
                  id="categoryFilter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-3 border border-red-950 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200/20   min-w-[180px]"
                >
                  <option value="">All Categories</option>
                  {uniqueCategories.map((category) => (
                    <option
                      className="text-black"
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ))}
                </select>

                {/* Type Filter */}
                <label htmlFor="typeFilter" className="sr-only">
                  Type Filter
                </label>
                <select
                  id="typeFilter"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as any)}
                  className="px-4 py-3 border border-red-950  rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200/20   min-w-[120px]"
                >
                  <option className="text-black" value="all">
                    All Types
                  </option>
                  <option className="text-black" value="food">
                    Food
                  </option>
                  <option className="text-black" value="drink">
                    Drink
                  </option>
                  <option className="text-black" value="combo">
                    Combo
                  </option>
                </select>

                {/* Status Filter */}
                <label htmlFor="statusFilter" className="sr-only">
                  Status Filter
                </label>
                <select
                  id="statusFilter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-4 py-3 border border-red-950 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200/20  min-w-[120px]"
                >
                  <option className="text-black" value="all">
                    All Status
                  </option>
                  <option className="text-black" value="active">
                    Active
                  </option>
                  <option className="text-black" value="deleted">
                    Deleted
                  </option>
                </select>

                {/* Items per page */}
                <label htmlFor="itemsPerPage" className="sr-only">
                  Items Per Page
                </label>
                <select
                  id="itemsPerPage"
                  value={itemsPerPage.toString()}
                  onChange={(e) => setItemsPerPage(parseInt(e.target.value))}
                  className="px-4 py-3 border border-red-950  rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200/20  min-w-[80px]"
                >
                  <option className="text-black" value="5">
                    5
                  </option>
                  <option className="text-black" value="10">
                    10
                  </option>
                  <option className="text-black" value="20">
                    20
                  </option>
                  <option className="text-black" value="50">
                    50
                  </option>
                </select>

                {/* Clear Filters */}
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="flex items-center space-x-2 border-slate-600 hover:bg-slate-700 bg-slate-800/50 rounded-xl px-4 py-3 text-white"
                >
                  <Filter className="h-4 w-4" />
                  <span>Clear</span>
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Error Alert */}
        {error && <Alert variant="error" title="Error" message={error} />}

        {/* Products Table */}
        <Card className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/50">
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
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Discount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-background divide-y divide-border">
                {loading && products.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-16 text-center">
                      <Spinner className="mx-auto" />
                      <p className="mt-4 text-sm text-muted-foreground">
                        Loading products...
                      </p>
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-16 text-center">
                      <p className="text-sm text-muted-foreground">
                        No products found
                      </p>
                    </td>
                  </tr>
                ) : (
                  products.map((product, index) => (
                    <tr
                      key={product.id}
                      className="hover:bg-muted/30 transition-colors duration-200"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-primary">
                        #{product.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-foreground">
                          {product.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-muted-foreground font-medium">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          className={`${getTypeColor(
                            product.type
                          )} px-3 py-1 rounded-full font-medium`}
                        >
                          {product.type}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-400">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {product.type?.toLowerCase() === "combo" ? (
                          product.discount !== null &&
                          product.discount !== undefined &&
                          product.discount > 0 ? (
                            <span className="text-emerald-400 font-bold bg-emerald-900/50 px-2 py-1 rounded-full border border-emerald-700">
                              {product.discount}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground">0%</span>
                          )
                        ) : (
                          <span className="text-muted-foreground">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          className={`${getStatusColor(
                            product.is_deleted
                          )} px-3 py-1 rounded-full font-medium`}
                        >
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
                                className="flex items-center space-x-1 border-amber-600 text-amber-400 hover:bg-amber-900/20 bg-muted/50 rounded-lg px-3 py-2"
                              >
                                <Edit2 className="h-3 w-3" />
                                <span>Edit</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => showDeleteProductModal(product)}
                                disabled={isSoftDeleting}
                                className="flex items-center space-x-1 border-rose-600 text-rose-400 hover:bg-rose-900/20 bg-muted/50 rounded-lg px-3 py-2"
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
                                className="flex items-center space-x-1 border-emerald-600 text-emerald-400 hover:bg-emerald-900/20 bg-muted/50 rounded-lg px-3 py-2"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>Restore</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => showDeleteProductModal(product)}
                                disabled={isDeleting}
                                className="flex items-center space-x-1 border-rose-600 text-rose-400 hover:bg-rose-900/20 bg-muted/50 rounded-lg px-3 py-2"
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
            <div className="px-6 py-4 border-t border-slate-700 bg-gradient-to-r from-slate-800 to-slate-700">
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-300 font-medium">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, totalItems)} of{" "}
                  {totalItems} results
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  itemsPerPage={itemsPerPage}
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
    </div>
  );
}
