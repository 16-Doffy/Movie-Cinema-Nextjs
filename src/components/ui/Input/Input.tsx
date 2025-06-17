import React from 'react';
import { InputProps } from './Input.types';
import { inputStyles } from './Input.styles';

const Input: React.FC<InputProps> = ({
  variant = 'outline',
  size = 'md',
  label,
  error,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}) => {
  const baseClassName = inputStyles.base;
  const variantClassName = inputStyles.variants[variant];
  const sizeClassName = inputStyles.sizes[size];
  const errorClassName = error ? inputStyles.error : '';
  const disabledClassName = disabled ? inputStyles.disabled : '';
  const leftIconClassName = leftIcon ? inputStyles.icon.left : '';
  const rightIconClassName = rightIcon ? inputStyles.icon.right : '';
  const fullWidthClassName = fullWidth ? inputStyles.fullWidth : '';

  const inputClassName = [
    baseClassName,
    variantClassName,
    sizeClassName,
    errorClassName,
    disabledClassName,
    leftIconClassName,
    rightIconClassName,
    fullWidthClassName,
    className
  ].join(' ');

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && <label className={inputStyles.label}>{label}</label>}
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          className={inputClassName}
          disabled={disabled}
          {...props}
        />
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            {rightIcon}
          </div>
        )}
      </div>
      {error && <p className={inputStyles.errorMessage}>{error}</p>}
    </div>
  );
};

export default Input; 