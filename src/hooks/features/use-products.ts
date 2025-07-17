import { useQuery } from "@tanstack/react-query";
import { EmployeeBookingProduct } from "@/constants/employee-booking";
import { productsApi } from "@/api";
import type { Product } from "@/api/modules/products";

export function useProducts(initialProducts: EmployeeBookingProduct[] = []) {
  const {
    data: products = [],
    isLoading: loading,
    refetch: fetchProducts,
  } = useQuery({
    queryKey: ["employee-booking-products"],
    queryFn: async () => {
      const data = await productsApi.getAllProductsForUser();
      // Transform Product[] to EmployeeBookingProduct[]
      return (data || []).map((product: Product) => ({
        id: product.id,
        name: product.name,
        price: product.price.toString(),
        category: product.category,
        type: product.type,
        discount: product.discount || null,
      }));
    },
    enabled: initialProducts.length === 0,
    initialData: initialProducts.length > 0 ? initialProducts : undefined,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const getBeverages = () =>
    products.filter(
      (p) =>
        p.category?.toLowerCase() === "beverage" &&
        p.type?.toLowerCase() !== "combo"
    );

  const getFoodAndSnacks = () =>
    products.filter(
      (p) =>
        p.category?.toLowerCase() !== "beverage" &&
        p.type?.toLowerCase() !== "combo"
    );

  const getCombos = () =>
    products.filter((p) => p.type?.toLowerCase() === "combo");

  const calculateProductPrice = (product: EmployeeBookingProduct) => {
    const basePrice = parseFloat(product.price);
    const isCombo = product.type?.toLowerCase() === "combo";
    const discountRate = (product.discount || 0) * 0.01;
    const hasDiscount = discountRate > 0;

    if (isCombo && hasDiscount) {
      const discountAmount = basePrice * discountRate;
      const finalPrice = basePrice - discountAmount;
      return Math.ceil(finalPrice / 1000) * 1000; // Round up to nearest 1000
    }

    return basePrice;
  };

  return {
    products,
    loading,
    fetchProducts,
    getBeverages,
    getFoodAndSnacks,
    getCombos,
    calculateProductPrice,
  };
}
