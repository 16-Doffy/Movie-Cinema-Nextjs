import { useState } from "react";
import {
  EmployeeBookingCartItem,
  EmployeeBookingSchedule,
} from "@/constants/employee-booking";
import { ordersApi } from "@/api";
import { Promotion } from "@/api/types";
import { roundUpToNearest } from "@/utils/roundUtils";
import { printTwoVersions, BillPrintData } from "@/utils/printUtils";
import toast from "react-hot-toast";

export function usePayment() {
  const [loading, setLoading] = useState(false);

  const processPayment = async (
    cart: EmployeeBookingCartItem[],
    selectedSchedule: EmployeeBookingSchedule,
    customerId: string | null,
    paymentMethodId: string,
    selectedPromotion: Promotion | null,
    onSuccess: (orderData?: any) => void,
    onError: (error: string) => void
  ) => {
    // Validation
    if (!selectedSchedule) {
      onError("Please select a schedule before completing the booking");
      return;
    }

    if (cart.length === 0) {
      onError("Please select seats before completing the booking");
      return;
    }

    const ticketItems = cart.filter((item) => item.type === "ticket");
    if (ticketItems.length === 0) {
      onError("Please select at least one seat before completing the booking");
      return;
    }

    if (!paymentMethodId) {
      onError("Please select a payment method");
      return;
    }

    // Users cannot use cash payment
    if (paymentMethodId === "1") {
      onError("Cash payment is not available for online bookings. Please select an online payment method.");
      return;
    }

    setLoading(true);
    try {
      // Get ticket items from cart
      const ticketSeats = cart
        .filter((item) => item.type === "ticket")
        .map((item) => {
          const nameStr = typeof item.name === "string" ? item.name : "";
          // Parse seat information from name format: "A5 - Standard"
          const seatPart = nameStr.split(" - ")[0]; // Get "A5" part
          const seatMatch = seatPart.match(/^([A-Z]+)(\d+)$/); // Match letter(s) and number(s)

          return {
            id: item.id as string,
            seat_row: seatMatch ? seatMatch[1] : "N/A", // Extract letter part (A, B, etc.)
            seat_column: seatMatch ? seatMatch[2] : "N/A", // Extract number part (1, 2, etc.)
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

      console.log("Order data being sent:", orderData); // Debug log
      console.log("Payment method ID:", paymentMethodId); // Debug log
      console.log("Schedule ID:", selectedSchedule.id); // Debug log

      const orderResponse = await ordersApi.createOrder(orderData);
      console.log("Order response:", orderResponse); // Debug log

      // Validate order response
      if (!orderResponse) {
        onError("No response from server. Please try again.");
        return;
      }

      // Handle payment URL redirection for online payments
      if (orderResponse.payUrl && paymentMethodId !== "1") {
        console.log("Redirecting to payment URL:", orderResponse.payUrl);
        window.location.href = orderResponse.payUrl;
        return; // Don't call onSuccess for redirects
      } else {
        if (paymentMethodId !== "1" && !orderResponse.payUrl) {
          onError(
            "Payment URL not provided by the server. Please try again or contact support."
          );
          return;
        }

        // For cash payments or successful online payments, return order data
        const confirmationData = {
          id: `ORDER_${Date.now()}`,
          total_prices: `${totalPrice.toLocaleString("vi-VN")} VND`,
          status: "success",
          created_at: new Date().toISOString(),
          payment_method: {
            name: paymentMethodId === "1" ? "Cash" : "Online Payment",
            type: paymentMethodId === "1" ? "cash" : "online",
          },
          schedule: {
            movie: selectedSchedule.movie,
            show_time: selectedSchedule.start_movie_time,
            cinema_room: {
              name: `Room ${selectedSchedule.cinemaRoom.id}`,
            },
          },
          seats: ticketSeats.map((seat, index) => ({
            seat_row: seat.seat_row,
            seat_column: seat.seat_column,
            audience_type: seat.audience_type,
            ticket_type: {
              ticket_name: "Standard",
              price: cart.find((item) => item.id === seat.id)?.price || 0,
            },
          })),
          orderExtras: cart
            .filter((item) => item.type === "product")
            .map((item) => ({
              product: {
                name: item.name,
                type: "Food & Beverage",
              },
              quantity: item.quantity,
              unit_price: String(item.price),
            })),
          qr_code: paymentMethodId !== "1" ? `QR_${Date.now()}` : undefined,
          customer: customerId
            ? {
                username: customerId,
                email: "",
              }
            : undefined,
          promotion: selectedPromotion
            ? {
                title: selectedPromotion.title,
                discount: selectedPromotion.discount || 0,
              }
            : undefined,
        };

        // Auto-print 2 versions of the bill for employee booking
        const billData: BillPrintData = {
          orderId: confirmationData.id,
          totalPrice: confirmationData.total_prices,
          paymentMethod: confirmationData.payment_method.name,
          customerId: confirmationData.customer?.username,
          movieName: confirmationData.schedule.movie.name,
          showTime: confirmationData.schedule.show_time,
          theater: confirmationData.schedule.cinema_room.name,
          seats: confirmationData.seats.map(seat => ({
            seatRow: seat.seat_row,
            seatColumn: seat.seat_column,
            audienceType: seat.audience_type,
            price: seat.ticket_type.price,
          })),
          products: confirmationData.orderExtras?.map(item => ({
            name: item.product.name,
            quantity: item.quantity,
            unitPrice: parseInt(item.unit_price),
          })),
          promotion: confirmationData.promotion ? {
            title: confirmationData.promotion.title,
            discount: confirmationData.promotion.discount,
          } : undefined,
          bookingDate: confirmationData.created_at,
        };

        // Trigger auto-print of 2 versions
        printTwoVersions(billData);

        onSuccess(confirmationData);
      }
    } catch (error) {
      console.error("Payment error:", error); // Debug log

      let errorMessage = "Booking failed. Please try again.";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "object" && error !== null) {
        // Handle API error responses
        const apiError = error as any;
        if (apiError.response?.data?.message) {
          errorMessage = apiError.response.data.message;
        } else if (apiError.message) {
          errorMessage = apiError.message;
        }
      }

      toast.error(errorMessage);
      onError(errorMessage);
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
