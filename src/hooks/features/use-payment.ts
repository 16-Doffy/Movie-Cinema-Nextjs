import { useState } from "react";
import {
  EmployeeBookingCartItem,
  EmployeeBookingSchedule,
} from "@/constants/employee-booking";
import { ordersApi } from "@/api";

export function usePayment() {
  const [loading, setLoading] = useState(false);

  const processPayment = async (
    cart: EmployeeBookingCartItem[],
    selectedSchedule: EmployeeBookingSchedule,
    customerId: string | null,
    paymentMethodId: string,
    onSuccess: () => void,
    onError: (error: string) => void
  ) => {
    if (!selectedSchedule || cart.length === 0) {
      onError("Please select seats before completing the booking");
      return;
    }

    setLoading(true);
    try {
      // Get ticket items from cart
      const ticketSeats = cart
        .filter((item) => item.type === "ticket")
        .map((item) => ({
          id: item.id as string,
          seat_row: item.name.split(" - ")[0].slice(0, 1), // Extract row from "A5 - Standard"
          seat_column: item.name.split(" - ")[0].slice(1), // Extract column from "A5 - Standard"
          audience_type: item.audience_type || "adult",
        }));

      // Calculate total price
      const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );

      // Create order payload
      const orderData = {
        payment_method_id: paymentMethodId,
        total_prices: totalPrice.toString(),
        promotion_id: 1, // Default promotion
        schedule_id: selectedSchedule.id,
        seats: ticketSeats,
        products: cart
          .filter((item) => item.type === "product")
          .map((item) => ({
            product_id: item.id as number,
            quantity: item.quantity,
          })),
        ...(customerId && { customer_id: customerId }), // Only include if provided
      };

      console.log("Sending order data:", orderData);
      const orderResponse = await ordersApi.createOrder(orderData);

      console.log("Order response:", orderResponse);
      console.log("Payment method ID:", paymentMethodId);
      console.log("Payment URL:", orderResponse.payUrl);

      // Handle payment URL redirection for online payments
      if (orderResponse.payUrl && paymentMethodId !== "1") {
        console.log("Redirecting to payment URL:", orderResponse.payUrl);
        // Show user feedback before redirect
        alert("Redirecting to payment gateway...");
        // For online payments, redirect to third-party payment URL
        window.location.href = orderResponse.payUrl;
      } else {
        console.log("Processing as cash payment or no payment URL provided");
        if (paymentMethodId !== "1" && !orderResponse.payUrl) {
          onError(
            "Payment URL not provided by the server. Please try again or contact support."
          );
          return;
        }
        // For cash payments or if no payment URL is provided, complete immediately
        onSuccess();
      }
    } catch (error) {
      console.error("Error creating booking:", error);
      onError(
        error instanceof Error
          ? error.message
          : "Booking failed. Please try again."
      );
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
        total: tickets.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
        items: tickets,
      },
      products: {
        count: products.reduce((sum, item) => sum + item.quantity, 0),
        total: products.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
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
