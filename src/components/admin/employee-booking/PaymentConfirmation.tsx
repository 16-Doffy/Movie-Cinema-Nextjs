import PaymentConfirmationClient from "./PaymentConfirmationClient";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
} from "@/api/types";
import type { BarcodeScanResult } from "@/api/modules/barcode";

interface PaymentConfirmationProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  loading: boolean;
  totalPrice: number;
  customerId: string;
  selectedPaymentMethod: string;
  getCinemaRoomName: (roomId: number) => string;
  onBack: () => void;
  onPayment: (customerId: string | null, paymentMethodId: string) => void;
  onCustomerIdChange: (customerId: string) => void;
  onPaymentMethodChange: (paymentMethodId: string) => void;
}

export default function PaymentConfirmation(props: PaymentConfirmationProps) {
  return <PaymentConfirmationClient {...props} />;
}
