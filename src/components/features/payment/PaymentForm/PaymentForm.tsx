import React, { useState } from 'react';
import { PaymentFormProps, PaymentFormData } from './PaymentForm.types';
import { paymentFormStyles } from './PaymentForm.styles';
import { Button, Input } from '@/components/ui';
import Alert from '@/components/ui/Alert';
import Spinner from '@/components/ui/Spinner';
import { CreditCardIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

const PaymentForm: React.FC<PaymentFormProps> = ({
  amount,
  onSubmit,
  onCancel,
  isLoading,
  error
}) => {
  const [formData, setFormData] = useState<PaymentFormData>({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
    amount
  });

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

    setFormData((prev) => ({
      ...prev,
      [name]: formattedValue
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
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

        {error && (
          <Alert variant="error" message={error} className="mb-4" />
        )}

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