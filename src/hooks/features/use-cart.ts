import { useState } from "react";
import {
  EmployeeBookingCartItem,
  EmployeeBookingProduct,
  EmployeeBookingSelectedSeat,
  EmployeeBookingSeatType,
} from "@/constants/employee-booking";
import { Promotion } from "@/api/types";

export function useCart() {
  const [cart, setCart] = useState<EmployeeBookingCartItem[]>([]);

  const addTicketsToCart = (
    selectedSeats: EmployeeBookingSelectedSeat[],
    seatTypes: EmployeeBookingSeatType[]
  ) => {
    // Filter out seats that are already in cart to avoid duplication
    const ticketsInCart = cart.filter((item) => item.type === "ticket");
    const newSeats = selectedSeats.filter(
      (seat) => !ticketsInCart.find((ticket) => ticket.id === seat.id)
    );

    if (newSeats.length === 0) return;

    const ticketItems: EmployeeBookingCartItem[] = newSeats.map((seat) => {
      const seatType = seatTypes.find((type) => type.id === seat.seat_type_id);
      return {
        type: "ticket",
        id: seat.id,
        name: `${seat.row}${seat.column} - ${
          seatType?.seat_type_name || "Standard"
        }`,
        quantity: 1,
        price: seat.price,
        audience_type: seat.audience_type,
      };
    });

    setCart([...cart, ...ticketItems]);
  };

  // 💰 Simple Round UP Strategy (Business Safe)
  const roundUpToNearest1000 = (price: number) => {
    return Math.ceil(price / 1000) * 1000;
  };

  // 🎯 Enhanced discount logic for better consistency
  const calculateProductPrice = (product: EmployeeBookingProduct) => {
    const basePrice = parseFloat(product.price);
    // Check category for combo (EmployeeBookingProduct doesn't have type field)
    const isCombo = product.category?.toLowerCase() === "combo";
    const hasDiscount = isCombo && product.discount && product.discount > 0;

    if (hasDiscount) {
      const discountAmount = (basePrice * product.discount!) / 100;
      const finalPrice = basePrice - discountAmount;
      const roundedPrice = roundUpToNearest1000(finalPrice);
      
      return roundedPrice;
    }

    return basePrice;
  };

  const addProductToCart = (product: EmployeeBookingProduct) => {
    const existingItem = cart.find(
      (item) => item.type === "product" && item.id === product.id
    );

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      const price = calculateProductPrice(product);

      setCart([
        ...cart,
        {
          type: "product",
          id: product.id,
          name: product.name,
          quantity: 1,
          price,
          // Note: Additional properties like originalPrice, hasDiscount, discountPercent 
          // can be stored but aren't part of the base EmployeeBookingCartItem interface
        } as EmployeeBookingCartItem & {
          originalPrice?: number;
          hasDiscount?: boolean;
          discountPercent?: number;
        },
      ]);
    }
  };

  const updateCartQuantity = (itemId: string | number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(cart.filter((item) => item.id !== itemId));
    } else {
      setCart(
        cart.map((item) =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const removeFromCart = (itemId: string | number) => {
    setCart(cart.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotalPrice = (selectedPromotion?: Promotion | null) => {
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    
    if (!selectedPromotion) {
      return Math.ceil(subtotal / 1000) * 1000;
    }

    // Calculate discount based on promotion type
    let discountAmount = 0;
    
    if (selectedPromotion.promotionType?.type === "percentage") {
      // Percentage discount
      const discountPercentage = parseFloat(selectedPromotion.discount.toString().replace('%', ''));
      discountAmount = subtotal * (discountPercentage / 100);
    } else if (selectedPromotion.promotionType?.type === "amount") {
      // Fixed amount discount
      discountAmount = parseFloat(selectedPromotion.discount.toString());
    } else {
      // Fallback: try to parse discount as percentage
      const discountStr = selectedPromotion.discount.toString();
      if (discountStr.includes('%')) {
        const discountPercentage = parseFloat(discountStr.replace('%', ''));
        discountAmount = subtotal * (discountPercentage / 100);
      } else {
        discountAmount = parseFloat(discountStr);
      }
    }

    // Ensure discount doesn't exceed subtotal
    discountAmount = Math.min(discountAmount, subtotal);
    
    // Làm tròn lên 1000 sau khi trừ discount
    return Math.ceil(Math.max(0, subtotal - discountAmount) / 1000) * 1000;
  };

  // Get subtotal (before promotion discount)
  const getSubtotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getDiscountAmount = (selectedPromotion?: Promotion | null) => {
    if (!selectedPromotion) return 0;
    
    const subtotal = getSubtotal();
    
    let discountAmount = 0;
    
    if (selectedPromotion.promotionType?.type === "percentage") {
      const discountPercentage = parseFloat(selectedPromotion.discount.toString().replace('%', ''));
      discountAmount = subtotal * (discountPercentage / 100);
    } else if (selectedPromotion.promotionType?.type === "amount") {
      discountAmount = parseFloat(selectedPromotion.discount.toString());
    } else {
      const discountStr = selectedPromotion.discount.toString();
      if (discountStr.includes('%')) {
        const discountPercentage = parseFloat(discountStr.replace('%', ''));
        discountAmount = subtotal * (discountPercentage / 100);
      } else {
        discountAmount = parseFloat(discountStr);
      }
    }

    return Math.min(discountAmount, subtotal);
  };

  const getTicketItems = () => cart.filter((item) => item.type === "ticket");
  const getProductItems = () => cart.filter((item) => item.type === "product");

  const getCartSummary = () => ({
    totalItems: cart.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: getTotalPrice(),
    ticketCount: getTicketItems().reduce((sum, item) => sum + item.quantity, 0),
    productCount: getProductItems().reduce(
      (sum, item) => sum + item.quantity,
      0
    ),
  });

  return {
    cart,
    setCart,
    addTicketsToCart,
    addProductToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    getTotalPrice,
    getSubtotal,
    getDiscountAmount,
    getTicketItems,
    getProductItems,
    getCartSummary,
  };
}
