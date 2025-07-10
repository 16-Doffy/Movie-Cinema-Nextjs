import { useState, useEffect } from "react";
import { EmployeeBookingProduct } from "@/constants/employee-booking";
import { productsApi } from "@/api";
import type { Product } from "@/api/modules/products";

export function useProducts(initialProducts: EmployeeBookingProduct[] = []) {
  const [products, setProducts] = useState<EmployeeBookingProduct[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productsApi.getAllProducts();
      
      // Validate that data is an array before processing
      if (!Array.isArray(data)) {
        console.error("❌ API returned non-array data:", data);
        setProducts([]);
        return;
      }
      
      // Transform Product[] to EmployeeBookingProduct[]
      const transformedProducts = data
        .filter(
          (product) =>
            product.id !== undefined &&
            product.name !== undefined &&
            product.price !== undefined &&
            product.category !== undefined &&
            product.type !== undefined
        )
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price.toString(), // Convert number to string
          category: product.category,
          type: product.type,
          discount: product.discount || null,
        }));
      setProducts(transformedProducts);
    } catch (error) {
      console.error("❌ Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch if no initial data was provided
    if (initialProducts.length === 0) {
      fetchProducts();
    }
  }, [initialProducts.length]);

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