"use client";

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
import Modal from '@/components/ui/Modal/Modal';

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
  const [showCashModal, setShowCashModal] = useState(false);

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
          onCashSelected={() => setShowCashModal(true)}
        />
      </div>
      <Modal isOpen={showCashModal} onClose={() => setShowCashModal(false)} title="Thông báo">
        <div
          style={{
            padding: 24,
            textAlign: "center",
            background: "#18181b",
            color: "#fff",
            borderRadius: 16,
            minWidth: 320
          }}
        >
          <p style={{ fontSize: 18, marginBottom: 16, color: "#fff" }}>
            Nếu chọn thanh toán bằng <b>Cash</b> thì quý khách vui lòng mua vé và thanh toán tiền mặt tại quầy.
          </p>
          <button
            style={{
              padding: '10px 32px',
              borderRadius: 8,
              background: '#e11d48',
              color: '#fff',
              fontWeight: 600,
              fontSize: 16,
              border: 'none',
              cursor: 'pointer',
              marginTop: 8
            }}
            onClick={() => setShowCashModal(false)}
          >
            Đóng
          </button>
        </div>
      </Modal>
    </PageLayout>
  );
} 