import React, { useState } from 'react';
import { PaymentFormProps, PaymentFormData } from './PaymentForm.types';
import { paymentFormStyles } from './PaymentForm.styles';

import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';
import { CreditCardIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { FaCcPaypal, FaCcVisa } from 'react-icons/fa';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const paymentMethods = [
  {
    key: 'paypal',
    label: 'PayPal',
    icon: <FaCcPaypal className="h-8 w-8 text-blue-500" />,
  },
  {
    key: 'momo',
    label: 'Momo',
    icon: <span className="text-3xl">💸</span>,
  },
  {
    key: 'visa',
    label: 'Visa Card',
    icon: <FaCcVisa className="h-8 w-8 text-indigo-500" />,
  },
];

const PaymentForm: React.FC<PaymentFormProps> = ({
  amount,
  onSubmit,
  onCancel,
  isLoading,
  error
}) => {
  const [formData, setFormData] = useState<any>({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
    momoPhone: '',
    paypalEmail: '',
    amount
  });
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'momo' | 'visa'>('paypal');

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

  if (isLoading) {
    return (
      <div className={paymentFormStyles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className={paymentFormStyles.container}>
      <form onSubmit={handleSubmit} className={paymentFormStyles.form}>
        <div className={paymentFormStyles.amount}>
          Total Amount: ${amount.toFixed(2)}
        </div>

        {/* Payment Method Selection */}
        <div className="flex gap-4 mb-8 justify-center">
          {paymentMethods.map((method) => (
            <button
              key={method.key}
              type="button"
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center min-w-[110px] shadow-sm
                ${paymentMethod === method.key ? 'border-primary bg-primary/10 shadow-lg scale-105' : 'border-white/20 hover:border-primary/60'}
              `}
              onClick={() => setPaymentMethod(method.key as any)}
            >
              {method.icon}
              <span className="mt-2 font-semibold text-base">
                {method.label}
              </span>
            </button>
          ))}
        </div>

        {error && (
          <Alert variant="error" message={error} className="mb-4" />
        )}

        {/* Dynamic Form Fields */}
        {paymentMethod === 'momo' && (
          <div className={paymentFormStyles.formGroup}>
            <label htmlFor="momoPhone" className={paymentFormStyles.label}>
              Số điện thoại Momo
            </label>
            <Input
              type="tel"
              id="momoPhone"
              name="momoPhone"
              value={formData.momoPhone}
              onChange={e => setFormData((prev: any) => ({ ...prev, momoPhone: e.target.value }))}
              required
              placeholder="Nhập số điện thoại liên kết Momo"
              className={paymentFormStyles.input}
            />
          </div>
        )}
        {paymentMethod === 'paypal' && (
          <div className={paymentFormStyles.formGroup}>
            <label htmlFor="paypalEmail" className={paymentFormStyles.label}>
              PayPal Email
            </label>
            <Input
              type="email"
              id="paypalEmail"
              name="paypalEmail"
              value={formData.paypalEmail}
              onChange={e => setFormData((prev: any) => ({ ...prev, paypalEmail: e.target.value }))}
              required
              placeholder="Nhập email PayPal"
              className={paymentFormStyles.input}
            />
          </div>
        )}
        {paymentMethod === 'visa' && (
          <>
            <div className={paymentFormStyles.formGroup}>
              <label htmlFor="cardNumber" className={paymentFormStyles.label}>
                Card Number
              </label>
              <div className="relative">
                <CreditCardIcon className={paymentFormStyles.cardIcon} />
                <Input
                  type="text"
                  id="cardNumber"
                  name="cardNumber"
                  value={formData.cardNumber}
                  onChange={handleChange}
                  required
                  maxLength={19}
                  placeholder="1234 5678 9012 3456"
                  className={paymentFormStyles.cardNumber}
                />
              </div>
            </div>

            <div className={paymentFormStyles.formGroup}>
              <label htmlFor="cardHolder" className={paymentFormStyles.label}>
                Card Holder Name
              </label>
              <Input
                type="text"
                id="cardHolder"
                name="cardHolder"
                value={formData.cardHolder}
                onChange={handleChange}
                required
                placeholder="JOHN DOE"
                className={paymentFormStyles.input}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className={paymentFormStyles.formGroup}>
                <label htmlFor="expiryDate" className={paymentFormStyles.label}>
                  Expiry Date
                </label>
                <Input
                  type="text"
                  id="expiryDate"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleChange}
                  required
                  placeholder="MM/YY"
                  className={paymentFormStyles.expiryCvv}
                />
              </div>

              <div className={paymentFormStyles.formGroup}>
                <label htmlFor="cvv" className={paymentFormStyles.label}>
                  CVV
                </label>
                <Input
                  type="text"
                  id="cvv"
                  name="cvv"
                  value={formData.cvv}
                  onChange={handleChange}
                  required
                  placeholder="123"
                  className={paymentFormStyles.expiryCvv}
                />
              </div>
            </div>
          </>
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
            type="submit"
            variant="default"
            className={paymentFormStyles.submitButton}
          >
            Pay Now
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PaymentForm; 