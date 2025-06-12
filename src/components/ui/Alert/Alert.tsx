import React from 'react';
import { AlertProps } from './Alert.types';
import { alertStyles } from './Alert.styles';
import { XIcon } from '@heroicons/react/outline';

const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  message,
  onClose,
  className = ''
}) => {
  const baseClassName = alertStyles.base;
  const variantClassName = alertStyles.variants[variant];

  const alertClassName = [
    baseClassName,
    variantClassName,
    className
  ].join(' ');

  return (
    <div className={alertClassName}>
      <div className={alertStyles.wrapper}>
        <div>
          {title && <h3 className={alertStyles.title}>{title}</h3>}
          <div className={alertStyles.message}>{message}</div>
        </div>
        {onClose && (
          <button
            type="button"
            className={alertStyles.closeButton}
            onClick={onClose}
            aria-label="Close"
          >
            <XIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default Alert; 