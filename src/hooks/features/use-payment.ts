import { useState } from "react";
import {
  EmployeeBookingCartItem,
  EmployeeBookingSchedule,
} from "@/constants/employee-booking";
import { ordersApi } from "@/api";
import { Promotion } from "@/api/types";
import { roundUpToNearest } from "@/utils/roundUtils";
import toast from "react-hot-toast";

export function usePayment() {
  const [loading, setLoading] = useState(false);

  const processPayment = async (
    cart: EmployeeBookingCartItem[],
    selectedSchedule: EmployeeBookingSchedule,
    customerId: string | null,
    paymentMethodId: string,
    selectedPromotion: Promotion | null,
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
        .map((item) => {
          const nameStr = typeof item.name === "string" ? item.name : "";
          return {
            id: item.id as string,
            seat_row: String(nameStr.split(" - ")[0].slice(0, 1)),
            seat_column: String(nameStr.split(" - ")[0].slice(1)),
            audience_type: item.audience_type || "adult",
          };
        });

      // Calculate total price before promotion
      const totalSeats = cart
        .filter((item) => item.type === "ticket")
        .reduce((total, item) => total + item.price * item.quantity, 0);
      const totalProduct = cart
        .filter((item) => item.type === "product")
        .reduce((total, item) => total + item.price * item.quantity, 0);
      const totalBeforePromotion = totalSeats + totalProduct;

      // Promotion logic
      let promotionAmount = 0;
      let promotionId = 1;
      if (selectedPromotion && selectedPromotion.id) {
        promotionId = selectedPromotion.id;
        const promotionDiscount = parseFloat(
          String(selectedPromotion.discount ?? "0")
        );
        const isPercentage =
          selectedPromotion.promotionType?.type === "percentage";
        promotionAmount = isPercentage
          ? Math.round(totalBeforePromotion * (promotionDiscount / 100))
          : Math.round(promotionDiscount);
      }
      // Final total after promotion and rounding
      const totalPrice = roundUpToNearest(
        totalBeforePromotion - promotionAmount,
        1000
      );

      // Create order payload
      const orderData = {
        payment_method_id: parseInt(paymentMethodId, 10), // Convert string to number
        total_prices: String(totalPrice),
        promotion_id: promotionId,
        schedule_id: selectedSchedule.id,
        seats: ticketSeats.map((seat) => ({
          id: seat.id,
          audience_type: seat.audience_type as "adult" | "children" | "student",
        })), // Simplified structure matching backend SeatInfo
        products: cart
          .filter((item) => item.type === "product")
          .map((item) => ({
            product_id: Number(item.id),
            quantity: Number(item.quantity),
          })),
        ...(customerId && { customer_id: customerId }), // Only include if provided
      };

      const orderResponse = await ordersApi.createOrder(orderData);

      // Handle payment URL redirection for online payments
      if (orderResponse.payUrl && paymentMethodId !== "1") {
        window.location.href = orderResponse.payUrl;
      } else {
        if (paymentMethodId !== "1" && !orderResponse.payUrl) {
          onError(
            "Payment URL not provided by the server. Please try again or contact support."
          );
          return;
        }
        onSuccess();
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Booking failed. Please try again."
      );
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
