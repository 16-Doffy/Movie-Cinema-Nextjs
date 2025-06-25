import { useState, useEffect } from "react";
import { EmployeeBookingProduct, API_URL } from "@/constants/employee-booking";

export function useProducts() {
  const [products, setProducts] = useState<EmployeeBookingProduct[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/products`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("❌ Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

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