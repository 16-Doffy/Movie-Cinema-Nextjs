"use client";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  DollarSign,
  Smartphone,
} from "lucide-react";
import { useHoldTimer } from "../useHoldTimer";
import PageLayout from '@/components/common/PageLayout';
import BackButton from '@/components/common/BackButton';
import PaymentForm from '@/components/features/payment/PaymentForm';

const paymentMethods = [
  {
    key: "paypal",
    label: "PayPal",
    icon: <DollarSign className="h-6 w-6 text-blue-500" />,
  },
  {
    key: "momo",
    label: "Momo",
    icon: <Smartphone className="h-6 w-6 text-pink-500" />,
  },
  {
    key: "visa",
    label: "Visa Card",
    icon: <CreditCard className="h-6 w-6 text-indigo-500" />,
  },
];

export default function PaymentPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { secondsLeft, expired } = useHoldTimer();

  const handlePay = async (formData: any) => {
    setIsPaying(true);
    setError(null);
    const ticketInfo = {
      ticketId: "123456",
      movieName: "The Dark Knight",
      showTime: "March 20, 2024 at 19:30",
      theater: "Theater 1 - IMAX",
      seats: ["A1", "A2"],
      price: 25.99,
    };
    localStorage.setItem("latest_ticket", JSON.stringify(ticketInfo));
    setTimeout(() => {
      router.push("/booking/success");
    }, 2000);
  };

  return (
    <PageLayout>
      <BackButton href="/booking/confirmation" label="Quay lại xác nhận" className="ml-0 mt-4" />
      <div className="w-full max-w-lg mx-auto">
        <PaymentForm
          amount={25.99}
          onSubmit={handlePay}
          onCancel={() => router.push('/booking/confirmation')}
          isLoading={isPaying}
          error={error ?? undefined}
        />
      </div>
    </PageLayout>
  );
} 