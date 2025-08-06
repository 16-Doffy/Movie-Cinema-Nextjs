import { useState, useEffect } from "react";
import { productsApi, Product } from "@/api/modules/products";
import { roundUpToNearest } from "@/utils/roundUtils";

interface RepayCartItem {
  type: "product" | "ticket";
  id: number | string;
  name: string;
  quantity: number;
  price: number;
  audience_type?: "adult" | "student" | "child";
}

export const useRepayCart = (originalOrderExtras: any[]) => {
  const [cart, setCart] = useState<RepayCartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch current products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const productsData = await productsApi.getAllProducts();
        setProducts(productsData);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Calculate price for a product (discounted for combos)
  const getProductPrice = (product: Product) => {
    const basePrice = parseFloat(product.price);

    // If it's a combo with discount, calculate the discounted price
    if (
      product.category?.toLowerCase() === "combo" &&
      product.discount &&
      product.discount > 0
    ) {
      const discountRate = product.discount / 100;
      const discountedPrice = basePrice * (1 - discountRate);
      return roundUpToNearest(discountedPrice, 1000); // Round up to nearest 1000
    }

    return basePrice;
  };

  // Initialize cart with original order extras
  useEffect(() => {
    if (originalOrderExtras.length > 0 && products.length > 0) {
      const cartItems: RepayCartItem[] = [];

      originalOrderExtras.forEach((extra) => {
        const product = products.find((p) => p.id === extra.product.id);
        if (product) {
          const price = getProductPrice(product);
          cartItems.push({
            type: "product",
            id: product.id,
            name: product.name,
            quantity: extra.quantity,
            price: price,
          });
        }
      });

      setCart(cartItems);
    }
  }, [originalOrderExtras, products]);

  // Update product quantity
  const updateProductQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity === 0) {
      // Remove product from cart
      setCart(
        cart.filter(
          (item) => !(item.type === "product" && item.id === productId)
        )
      );
    } else {
      // Update or add product to cart
      const existingProduct = cart.find(
        (item) => item.type === "product" && item.id === productId
      );
      const product = products.find((p) => p.id === productId);

      if (existingProduct) {
        // Update existing product quantity
        setCart(
          cart.map((item) =>
            item.type === "product" && item.id === productId
              ? { ...item, quantity: newQuantity }
              : item
          )
        );
      } else if (product) {
        // Add new product to cart
        const price = getProductPrice(product);
        const newProduct: RepayCartItem = {
          type: "product",
          id: product.id,
          name: product.name,
          quantity: newQuantity,
          price: price,
        };
        setCart([...cart, newProduct]);
      }
    }
  };

  // Calculate total price including tickets and products
  const getTotalPrice = (promotion?: any, originalTicketTotal?: string) => {
    // Calculate products subtotal - match backend logic exactly
    let totalProducts = 0;

    for (const cartItem of cart) {
      const product = products.find((p) => p.id === cartItem.id);
      if (product) {
        const productPrice = parseFloat(product.price);
        let finalPrice = productPrice;

        // Apply combo discount exactly like backend
        if (
          product.category?.toLowerCase() === "combo" &&
          product.discount &&
          product.discount > 0
        ) {
          finalPrice = productPrice * (1 - product.discount / 100);
        }

        totalProducts += finalPrice * cartItem.quantity;
      }
    }

    // Use total original ticket price directly (users can't change seats in repayment)
    const totalTickets = parseFloat(originalTicketTotal || "0");

    // Total before promotion
    const subtotal = totalProducts + totalTickets;

    // Debug logging
    console.log("=== TOTAL PRICE DEBUG ===");
    console.log("cart items:", cart);
    console.log("products from API:", products);
    console.log("totalProducts:", totalProducts);
    console.log("originalTicketTotal:", originalTicketTotal);
    console.log("totalTickets:", totalTickets);
    console.log("subtotal before promotion:", subtotal);
    console.log("selectedPromotion:", promotion);

    if (promotion && promotion.discount) {
      const promotionDiscount = parseFloat(promotion.discount);
      const isPercentage = promotion.promotionType?.type === "percentage";

      let discountAmount;
      if (isPercentage) {
        discountAmount = (promotionDiscount / 100) * subtotal;
      } else {
        discountAmount = promotionDiscount; // Fixed amount discount
      }

      const finalTotal = Math.round(subtotal - discountAmount);
      console.log("promotion discount:", promotion.discount);
      console.log("promotion type:", promotion.promotionType?.type);
      console.log("isPercentage:", isPercentage);
      console.log("discountAmount:", discountAmount);
      console.log("finalTotal after promotion:", finalTotal);
      console.log("==========================");
      return finalTotal;
    }

    console.log("finalTotal (no promotion):", subtotal);
    console.log("==========================");
    return subtotal;
  };

  return {
    cart,
    setCart,
    products,
    loading,
    updateProductQuantity,
    getTotalPrice,
    getProductPrice,
  };
};
