import React, { useState } from 'react';
import { PaymentFormProps, PaymentFormData } from './PaymentForm.types';
import { paymentFormStyles } from './PaymentForm.styles';

import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';
import { CreditCardIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { FaCcPaypal, FaCcVisa } from 'react-icons/fa';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usePaymentMethods } from 'src/hooks/features/payment/usePaymentMethods';
import { usePaymentRedirect } from 'src/hooks/features/payment/usePaymentRedirect';
import { DollarSign, Smartphone, CreditCard, Banknote, Landmark } from "lucide-react";

function getPaymentIcon(name: string) {
  switch (name.toLowerCase()) {
    case "cash":
      return <Banknote className="h-6 w-6 text-green-400 mr-2" />;
    case "momo":
      return <Smartphone className="h-6 w-6 text-pink-500 mr-2" />;
    case "paypal":
      return <DollarSign className="h-6 w-6 text-blue-500 mr-2" />;
    case "visa":
      return <CreditCard className="h-6 w-6 text-indigo-500 mr-2" />;
    case "vnpay":
      return <Landmark className="h-6 w-6 text-red-500 mr-2" />;
    case "zalopay":
      return <Landmark className="h-6 w-6 text-cyan-400 mr-2" />;
    default:
      return <CreditCard className="h-6 w-6 text-gray-400 mr-2" />;
  }
}

interface PaymentFormPropsWithCash extends PaymentFormProps {
  onCashSelected?: () => void;
}

const PaymentForm: React.FC<PaymentFormPropsWithCash> = ({
  amount,
  onSubmit,
  onCancel,
  isLoading,
  error,
  onCashSelected
}) => {
  const [formData, setFormData] = useState<any>({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
    momoPhone: '',
    amount
  });
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'momo' | 'visa'>('paypal');
  const { data, isLoading: paymentMethodsLoading, error: paymentMethodsError } = usePaymentMethods();
  const paymentRedirect = usePaymentRedirect();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === 'cardNumber') {
      formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
    } else if (name === 'expiryDate') {
      formattedValue = value
        .replace(/\D/g, '')
        .replace(/(\d{2})(\d{0,2})/, '$1/$2')
        .substring(0, 5);
    } else if (name === 'cvv') {
      formattedValue = value.replace(/\D/g, '').substring(0, 3);
    }

    setFormData((prev: any) => ({
      ...prev,
      [name]: formattedValue
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, paymentMethod });
  };

  const handlePayNow = async () => {
    if (!paymentMethod) return alert('Vui lòng chọn phương thức thanh toán!');
    if (String(paymentMethod) === '1') {
      // Cash: gọi callback để hiện popup
      if (onCashSelected) return onCashSelected();
      alert('Nếu chọn thanh toán bằng Cash thì quý khách vui lòng mua vé và thanh toán tiền mặt tại quầy.');
      return;
    }
    // Gọi API lấy link thanh toán và redirect
    paymentRedirect.mutate({ payment_method_id: paymentMethod });
  };

  if (isLoading) {
    return (
      <div className={paymentFormStyles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (paymentMethodsLoading) return <div>Loading...</div>;
  if (paymentMethodsError) return <div>Error loading payment methods</div>;

  return (
    <div className={paymentFormStyles.container}>
      <form onSubmit={handleSubmit} className={paymentFormStyles.form}>
        <div className={paymentFormStyles.amount}>
          Total Amount: ${amount.toFixed(2)}
        </div>

        {/* Payment Method Selection */}
        <div
          className="payment-box"
          style={{
            background: "#18181b",
            borderRadius: "20px",
            padding: "32px 24px",
            boxShadow: "0 0 0 1.5px #e11d48, 0 8px 32px #0008",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            maxWidth: 700,
            margin: "0 auto 32px auto"
          }}
        >
          <h2 style={{ color: "#e11d48", fontWeight: 700, fontSize: 28, marginBottom: 24 }}>
            Payment
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 20,
              marginBottom: 8,
              justifyItems: 'center',
              width: '100%',
              maxWidth: 600
            }}
          >
            {(Array.isArray(data) ? data : []).map((method: { id: string; name: string }, idx: number) => (
              <button
                key={method.id}
                type="button"
                onClick={() => setPaymentMethod(method.id as any)}
                style={{
                  padding: "16px 18px",
                  borderRadius: "12px",
                  border: paymentMethod === method.id ? "2px solid #e11d48" : "1.5px solid #fff2",
                  background: paymentMethod === method.id ? "#e11d4820" : "transparent",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 20,
                  cursor: "pointer",
                  transition: 'all 0.2s',
                  boxShadow: paymentMethod === method.id ? '0 2px 8px #e11d4822' : undefined,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  minWidth: 0
                }}
              >
                {method.name}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <Alert variant="error" message={error} className="mb-4" />
        )}

        <div className={paymentFormStyles.secureBadge}>
          <ShieldCheckIcon className={paymentFormStyles.secureIcon} />
          <span>Secure Payment</span>
        </div>

        <div className={paymentFormStyles.actions}>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className={paymentFormStyles.cancelButton}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="default"
            className={paymentFormStyles.submitButton}
            onClick={handlePayNow}
          >
            Pay Now
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PaymentForm; 