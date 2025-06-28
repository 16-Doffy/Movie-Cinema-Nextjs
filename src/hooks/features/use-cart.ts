import { useState } from "react";
import {
  EmployeeBookingCartItem,
  EmployeeBookingProduct,
  EmployeeBookingSelectedSeat,
  EmployeeBookingSeatType,
} from "@/constants/employee-booking";
import { UserBookingCartItem } from "@/constants/user-booking";

export function useCart() {
  const [cart, setCart] = useState<UserBookingCartItem[]>([]);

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

    const ticketItems: UserBookingCartItem[] = newSeats.map((seat) => {
      const seatType = seatTypes.find((type) => type.id === seat.seat_type_id);
      return {
        type: "ticket",
        id: seat.id,
        name: `${seat.row}${seat.column} - ${seatType?.seat_type_name || "Standard"}`,
        quantity: 1,
        price: seat.price,
        audience_type: seat.audience_type,
        seat_type_id: seat.seat_type_id || seatType?.id,
        seat_type: seat.seat_type || seatType,
      };
    });

    setCart([...cart, ...ticketItems]);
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
      const price = (() => {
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
      })();

      setCart([
        ...cart,
        {
          type: "product",
          id: product.id,
          name: product.name,
          quantity: 1,
          price,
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

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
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
    getTicketItems,
    getProductItems,
    getCartSummary,
  };
}
