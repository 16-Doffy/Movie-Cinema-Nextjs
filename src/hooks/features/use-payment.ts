import { useState } from "react";
import { EmployeeBookingCartItem, EmployeeBookingSchedule, API_URL } from "@/constants/employee-booking";

export function usePayment() {
  const [loading, setLoading] = useState(false);

  const processPayment = async (
    cart: EmployeeBookingCartItem[],
    selectedSchedule: EmployeeBookingSchedule,
    onSuccess: () => void,
    onError: (error: string) => void
  ) => {
    if (!selectedSchedule || cart.length === 0) {
      onError("Please select seats before completing the booking");
      return;
    }

    setLoading(true);
    try {
      const token = sessionStorage.getItem("access_token");

      // Get ticket items from cart
      const ticketSeats = cart
        .filter((item) => item.type === "ticket")
        .map((item) => ({
          id: item.id,
          seat_row: item.name.split(" - ")[0].slice(0, 1), // Extract row from "A5 - Standard"
          seat_column: item.name.split(" - ")[0].slice(1), // Extract column from "A5 - Standard"
          audience_type: item.audience_type || "adult",
        }));

      // Calculate total price
      const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

      // Create order payload
      const orderData = {
        payment_method_id: "1", // Cash payment
        booking_date: new Date().toISOString(),
        total_prices: totalPrice.toString(),
        promotion_id: 1, // Default promotion
        schedule_id: selectedSchedule.id,
        seats: ticketSeats,
        products: cart
          .filter((item) => item.type === "product")
          .map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
      };

      const response = await fetch(`${API_URL}/order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        onSuccess();
      } else {
        const errorData = await response.json();
        console.error("Order creation failed:", errorData);
        throw new Error(errorData.message || "Booking failed");
      }
    } catch (error) {
      console.error("Error creating booking:", error);
      onError(error instanceof Error ? error.message : "Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (cart: EmployeeBookingCartItem[]) => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const generateOrderSummary = (cart: EmployeeBookingCartItem[]) => {
    const tickets = cart.filter((item) => item.type === "ticket");
    const products = cart.filter((item) => item.type === "product");

    return {
      tickets: {
        count: tickets.reduce((sum, item) => sum + item.quantity, 0),
        total: tickets.reduce((sum, item) => sum + item.price * item.quantity, 0),
        items: tickets,
      },
      products: {
        count: products.reduce((sum, item) => sum + item.quantity, 0),
        total: products.reduce((sum, item) => sum + item.price * item.quantity, 0),
        items: products,
      },
      grandTotal: calculateTotal(cart),
    };
  };

  return {
    loading,
    processPayment,
    calculateTotal,
    generateOrderSummary,
  };
} 