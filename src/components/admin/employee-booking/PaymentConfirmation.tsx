import PaymentConfirmationClient from "./PaymentConfirmationClient";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
  Promotion,
} from "@/api/types";

interface PaymentConfirmationProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  loading: boolean;
  totalPrice: number;
  customerId: string;
  selectedPaymentMethod: string;
  selectedPromotion: Promotion | null;
  getCinemaRoomName: (roomId: number) => string;
  onBack: () => void;
  onPayment: (customerId: string | null, paymentMethodId: string) => void;
  onCustomerIdChange: (customerId: string) => void;
  onPaymentMethodChange: (paymentMethodId: string) => void;
  onPromotionSelect: (promotion: Promotion | null) => void;
}

export default function PaymentConfirmation(props: PaymentConfirmationProps) {
  return <PaymentConfirmationClient {...props} />;
}
