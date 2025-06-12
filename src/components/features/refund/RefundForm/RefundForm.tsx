import React, { useState } from 'react';
import { RefundFormProps } from './RefundForm.types';
import { refundFormStyles } from './RefundForm.styles';
import Button from '@/components/common/Button';
import Alert from '@/components/common/Alert';
import Spinner from '@/components/common/Spinner';

const RefundForm: React.FC<RefundFormProps> = ({
  ticketId,
  movieTitle,
  showtime,
  totalAmount,
  onSubmit,
  onCancel,
  isLoading,
  error
}) => {
  const [formData, setFormData] = useState({
    reason: '',
    bankAccount: ''
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ticketId,
      ...formData
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div className={refundFormStyles.container}>
      <h2 className={refundFormStyles.title}>Request Refund</h2>

      <div className={refundFormStyles.info}>
        <div className={refundFormStyles.infoItem}>
          <span className={refundFormStyles.infoLabel}>Movie</span>
          <span className={refundFormStyles.infoValue}>{movieTitle}</span>
        </div>
        <div className={refundFormStyles.infoItem}>
          <span className={refundFormStyles.infoLabel}>Showtime</span>
          <span className={refundFormStyles.infoValue}>{showtime}</span>
        </div>
        <div className={refundFormStyles.infoItem}>
          <span className={refundFormStyles.infoLabel}>Amount</span>
          <span className={refundFormStyles.infoValue}>${totalAmount}</span>
        </div>
      </div>

      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit} className={refundFormStyles.form}>
        <div className={refundFormStyles.field}>
          <label htmlFor="reason" className={refundFormStyles.fieldLabel}>
            Reason for Refund
          </label>
          <textarea
            id="reason"
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className={refundFormStyles.textarea}
            required
          />
        </div>

        <div className={refundFormStyles.field}>
          <label htmlFor="bankAccount" className={refundFormStyles.fieldLabel}>
            Bank Account Number
          </label>
          <input
            type="text"
            id="bankAccount"
            name="bankAccount"
            value={formData.bankAccount}
            onChange={handleChange}
            className={refundFormStyles.input}
            required
          />
        </div>

        <div className={refundFormStyles.actions}>
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
          >
            Submit Request
          </Button>
        </div>
      </form>
    </div>
  );
};

export default RefundForm; 