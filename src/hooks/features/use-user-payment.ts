import { useState } from "react";
import { ordersApi } from "@/api/modules/orders";
import { UserBookingCartItem } from "@/constants/user-booking";

export function useUserPayment() {
  const [loading, setLoading] = useState(false);

  const processPayment = async (
    cart: UserBookingCartItem[],
    selectedSchedule: any,
    customerId: string | null,
    paymentMethodId: string,
    onSuccess: (orderResponse: any) => void,
    onError: (error: string) => void,
    paymentMethod: string
  ) => {
    if (!selectedSchedule || cart.length === 0) {
      onError("Please select seats before completing the booking");
      return;
    }

    setLoading(true);
    try {
      // Map lại seats để đảm bảo đủ trường
      const ticketSeats = cart
        .filter((item) => item.type === "ticket")
        .map((item) => ({
          id: item.id as string,
          seat_row: item.name.split(" - ")[0].slice(0, 1),
          seat_column: item.name.split(" - ")[0].slice(1),
          audience_type: item.audience_type || "adult",
          seat_type_id: item.seat_type_id ?? (item.seat_type?.id ?? 1),
          price: item.price,
          seat_type: item.seat_type ?? {},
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

      console.log("orderData gửi lên:", orderData);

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
        // For cash payments or if no payment URL is provided, complete immediately
        onSuccess(orderResponse);
      }
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Booking failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    processPayment,
  };
} 