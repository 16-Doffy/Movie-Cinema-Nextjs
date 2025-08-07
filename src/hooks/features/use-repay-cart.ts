import { useState, useEffect, useRef } from "react";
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
  const [cartInitialized, setCartInitialized] = useState(false);
  const previousOrderExtrasRef = useRef<string>("");

  // Reset cart initialization when order extras change
  useEffect(() => {
    // Create a hash of the current order extras
    const currentOrderExtrasHash = JSON.stringify(
      originalOrderExtras.map((extra) => ({
        productId: extra.product.id,
        quantity: extra.quantity,
      }))
    );

    // Only reset if the order extras have actually changed
    if (previousOrderExtrasRef.current !== currentOrderExtrasHash) {
      setCartInitialized(false);
      setCart([]);
      previousOrderExtrasRef.current = currentOrderExtrasHash;
    }
  }, [originalOrderExtras]);

  // Fetch current products - use the same API as Employee booking
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const productsData = await productsApi.getAllProductsForUser();
        setProducts(productsData);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Calculate real price for a product (for calculations) - no rounding
  const getProductRealPrice = (product: Product) => {
    const basePrice = parseFloat(product.price);

    // If it's a combo with discount, calculate the discounted price
    if (
      product.category?.toLowerCase() === "combo" &&
      product.discount &&
      product.discount > 0
    ) {
      const discountRate = product.discount / 100;
      const discountedPrice = basePrice * (1 - discountRate);
      return discountedPrice; // No rounding for calculations
    }

    return basePrice;
  };

  // Calculate display price for a product (for UI) - with rounding
  const getProductDisplayPrice = (product: Product) => {
    const realPrice = getProductRealPrice(product);
    return roundUpToNearest(realPrice, 1000); // Round up to nearest 1000 for display
  };

  // Initialize cart with original order extras (if any) after fresh products are loaded
  useEffect(() => {
    // Prevent infinite loop by only initializing once
    if (cartInitialized) {
      return;
    }

    // Always initialize cart, even if no original extras
    if (products.length > 0) {
      let cartItems: RepayCartItem[] = [];

      // If there are original order extras, try to pre-populate the cart
      if (originalOrderExtras.length > 0) {
        originalOrderExtras.forEach((extra) => {
          // Fix the comparison by converting both to numbers
          const product = products.find(
            (p) => Number(p.id) === Number(extra.product.id)
          );

          if (product) {
            const price = getProductDisplayPrice(product); // Use display price for cart items
            cartItems.push({
              type: "product",
              id: product.id,
              name: product.name,
              quantity: extra.quantity,
              price: price,
            });
          }
        });
      }

      setCart(cartItems);
      setCartInitialized(true); // Mark as initialized
    }
  }, [originalOrderExtras, products, cartInitialized]);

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
        const price = getProductDisplayPrice(product); // Use display price for cart items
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
        // Use real price for calculations (no rounding)
        const realPrice = getProductRealPrice(product);
        totalProducts += realPrice * cartItem.quantity;
      }
    }

    // Use total original ticket price directly (users can't change seats in repayment)
    const totalTickets = parseFloat(originalTicketTotal || "0");

    // Total before promotion
    const subtotal = totalProducts + totalTickets;

    if (promotion && promotion.discount) {
      const promotionDiscount = parseFloat(promotion.discount);
      const isPercentage = promotion.promotionType?.type === "percentage";

      let discountAmount;
      if (isPercentage) {
        discountAmount = (promotionDiscount / 100) * subtotal;
      } else {
        discountAmount = promotionDiscount; // Fixed amount discount
      }

      const finalTotal = roundUpToNearest(subtotal - discountAmount, 1000);
      return finalTotal;
    }

    return roundUpToNearest(subtotal, 1000);
  };

  return {
    cart,
    setCart,
    products,
    loading,
    updateProductQuantity,
    getTotalPrice,
    getProductRealPrice,
    getProductDisplayPrice,
  };
};
