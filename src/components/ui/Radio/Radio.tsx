import React from 'react';
import { RadioProps } from './Radio.types';
import { radioStyles } from './Radio.styles';

const Radio: React.FC<RadioProps> = ({
  size = 'md',
  label,
  error,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}) => {
  const baseClassName = radioStyles.base;
  const sizeClassName = radioStyles.sizes[size];
  const errorClassName = error ? radioStyles.error : '';
  const disabledClassName = disabled ? radioStyles.disabled : '';
  const fullWidthClassName = fullWidth ? radioStyles.fullWidth : '';

  const radioClassName = [
    baseClassName,
    sizeClassName,
    errorClassName,
    disabledClassName,
    fullWidthClassName,
    className
  ].join(' ');

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      <div className={radioStyles.wrapper}>
        <input
          type="radio"
          className={radioClassName}
          disabled={disabled}
          {...props}
        />
        {label && <label className={radioStyles.label}>{label}</label>}
      </div>
      {error && <p className={radioStyles.errorMessage}>{error}</p>}
    </div>
  );
};

export default Radio; 