import { useState, useEffect, useCallback, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  productsApi,
  Product,
  ProductFilters,
  CreateProductDto,
  UpdateProductDto,
} from "@/api/modules/products";

export interface ProductManagementState {
  products: Product[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  categoryFilter: string;
  typeFilter: "all" | "food" | "drink" | "combo";
  statusFilter: "all" | "active" | "deleted";
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
  totalItems: number;
  selectedProduct: Product | null;
  showCreateModal: boolean;
  showEditModal: boolean;
  showDeleteModal: boolean;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
}

export function useProductManagement() {
  const queryClient = useQueryClient();

  const [state, setState] = useState<ProductManagementState>({
    products: [],
    loading: false,
    error: null,
    searchTerm: "",
    categoryFilter: "",
    typeFilter: "all",
    statusFilter: "all",
    currentPage: 1,
    itemsPerPage: 10,
    totalPages: 0,
    totalItems: 0,
    selectedProduct: null,
    showCreateModal: false,
    showEditModal: false,
    showDeleteModal: false,
    sortBy: "product.id",
    sortOrder: "DESC",
  });

  // Build filters for API call
  const filters = useMemo((): ProductFilters => {
    const baseFilters: ProductFilters = {
      page: state.currentPage,
      take: state.itemsPerPage,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
    };

    if (state.searchTerm.trim()) {
      baseFilters.search = state.searchTerm.trim();
    }

    if (state.categoryFilter) {
      baseFilters.category = state.categoryFilter;
    }

    if (state.typeFilter !== "all") {
      baseFilters.type = state.typeFilter as "food" | "drink" | "combo";
    }

    if (state.statusFilter !== "all") {
      baseFilters.is_deleted = state.statusFilter === "deleted";
    }

    return baseFilters;
  }, [
    state.currentPage,
    state.itemsPerPage,
    state.searchTerm,
    state.categoryFilter,
    state.typeFilter,
    state.statusFilter,
    state.sortBy,
    state.sortOrder,
  ]);

  // Main query for products
  const {
    data: productsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["products", "admin", filters],
    queryFn: () => productsApi.getAllAdmin(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Update state when data changes
  useEffect(() => {
    if (productsResponse) {
      setState((prev) => ({
        ...prev,
        products: productsResponse.data,
        totalPages: productsResponse.meta.totalPages || 0,
        totalItems: productsResponse.meta.total || 0,
        loading: false,
        error: null,
      }));
    }
  }, [productsResponse]);

  // Update loading and error states
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      loading: isLoading,
      error: error?.message || null,
    }));
  }, [isLoading, error]);

    // Simple statistics from backend metadata - always current values
  const statistics = useMemo(() => {
    if (!productsResponse) {
      return {
        totalActive: 0,
        totalDeleted: 0,
        total: 0,
      };
    }

    // Always use current backend values - no conditional logic to prevent flickering
    return {
      totalActive: productsResponse.meta.activeCount || 0,
      totalDeleted: productsResponse.meta.deletedCount || 0,
      total: productsResponse.meta.total || 0,
    };
  }, [productsResponse]);

  // Action creators
  const setSearchTerm = useCallback((searchTerm: string) => {
    setState((prev) => ({ ...prev, searchTerm, currentPage: 1 }));
  }, []);

  const setCategoryFilter = useCallback((categoryFilter: string) => {
    setState((prev) => ({ ...prev, categoryFilter, currentPage: 1 }));
  }, []);

  const setTypeFilter = useCallback(
    (typeFilter: "all" | "food" | "drink" | "combo") => {
      setState((prev) => ({ ...prev, typeFilter, currentPage: 1 }));
    },
    []
  );

  const setStatusFilter = useCallback(
    (statusFilter: "all" | "active" | "deleted") => {
      setState((prev) => ({ ...prev, statusFilter, currentPage: 1 }));
    },
    []
  );

  const setCurrentPage = useCallback((currentPage: number) => {
    setState((prev) => ({ ...prev, currentPage }));
  }, []);

  const setItemsPerPage = useCallback((itemsPerPage: number) => {
    setState((prev) => ({ ...prev, itemsPerPage, currentPage: 1 }));
  }, []);

  const setSorting = useCallback(
    (sortBy: string, sortOrder: "ASC" | "DESC") => {
      setState((prev) => ({ ...prev, sortBy, sortOrder, currentPage: 1 }));
    },
    []
  );

  const clearFilters = useCallback(() => {
    setState((prev) => ({
      ...prev,
      searchTerm: "",
      categoryFilter: "",
      typeFilter: "all",
      statusFilter: "all",
      currentPage: 1,
      sortBy: "product.id",
      sortOrder: "DESC",
    }));
  }, []);

  const selectProduct = useCallback((product: Product | null) => {
    setState((prev) => ({ ...prev, selectedProduct: product }));
  }, []);

  const showCreateProductModal = useCallback(() => {
    setState((prev) => ({ ...prev, showCreateModal: true }));
  }, []);

  const hideCreateProductModal = useCallback(() => {
    setState((prev) => ({ ...prev, showCreateModal: false }));
  }, []);

  const showEditProductModal = useCallback((product: Product) => {
    setState((prev) => ({
      ...prev,
      selectedProduct: product,
      showEditModal: true,
    }));
  }, []);

  const hideEditProductModal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedProduct: null,
      showEditModal: false,
    }));
  }, []);

  const showDeleteProductModal = useCallback((product: Product) => {
    setState((prev) => ({
      ...prev,
      selectedProduct: product,
      showDeleteModal: true,
    }));
  }, []);

  const hideDeleteProductModal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedProduct: null,
      showDeleteModal: false,
    }));
  }, []);

  const refreshProducts = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    ...state,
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
      selectProduct,
      showCreateProductModal,
      hideCreateProductModal,
      showEditProductModal,
      hideEditProductModal,
      showDeleteProductModal,
      hideDeleteProductModal,
      refreshProducts,
    },
  };
}

// Hook for product CRUD operations
export function useProductMutations() {
  const queryClient = useQueryClient();

  // Create product mutation
  const createProductMutation = useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // Update product mutation
  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateProductDto }) =>
      productsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: productsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // Soft delete product mutation
  const softDeleteProductMutation = useMutation({
    mutationFn: productsApi.softDelete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // Restore product mutation
  const restoreProductMutation = useMutation({
    mutationFn: productsApi.restore,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  return {
    createProduct: createProductMutation.mutateAsync,
    updateProduct: updateProductMutation.mutateAsync,
    deleteProduct: deleteProductMutation.mutateAsync,
    softDeleteProduct: softDeleteProductMutation.mutateAsync,
    restoreProduct: restoreProductMutation.mutateAsync,
    isCreating: createProductMutation.isPending,
    isUpdating: updateProductMutation.isPending,
    isDeleting: deleteProductMutation.isPending,
    isSoftDeleting: softDeleteProductMutation.isPending,
    isRestoring: restoreProductMutation.isPending,
  };
}

// Hook for getting single product
export function useProduct(id: number) {
  return useQuery({
    queryKey: ["products", id],
    queryFn: () => productsApi.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Hook for getting user products (for dropdown, selection, etc.)
export function useUserProducts() {
  return useQuery({
    queryKey: ["products", "user"],
    queryFn: productsApi.getAllUser,
    staleTime: 10 * 60 * 1000, // 10 minutes for user data
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
}
