import React from 'react';
import { SpinnerProps } from './Spinner.types';
import { spinnerStyles } from './Spinner.styles';

const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  variant = 'primary',
  className = ''
}) => {
  const baseClassName = spinnerStyles.base;
  const sizeClassName = spinnerStyles.sizes[size];
  const variantClassName = spinnerStyles.variants[variant];

  const spinnerClassName = [
    baseClassName,
    sizeClassName,
    variantClassName,
    className
  ].join(' ');

  return (
    <div
      className={spinnerClassName}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Spinner; 