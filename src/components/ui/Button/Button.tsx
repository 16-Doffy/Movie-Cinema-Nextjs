import React from 'react';
import { ButtonProps } from './Button.types';
import { buttonStyles } from './Button.styles';
import Spinner from '@/components/ui/Spinner';

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}) => {
  const baseClassName = buttonStyles.base;
  const variantClassName = buttonStyles.variants[variant];
  const sizeClassName = buttonStyles.sizes[size];
  const disabledClassName = disabled ? buttonStyles.disabled : '';
  const loadingClassName = isLoading ? buttonStyles.loading : '';
  const fullWidthClassName = fullWidth ? buttonStyles.fullWidth : '';

  const buttonClassName = [
    baseClassName,
    variantClassName,
    sizeClassName,
    disabledClassName,
    loadingClassName,
    fullWidthClassName,
    className
  ].join(' ');

  return (
    <button
      className={buttonClassName}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Spinner size="sm" />
        </div>
      )}
      {leftIcon && (
        <span className={buttonStyles.icon.left}>{leftIcon}</span>
      )}
      {children}
      {rightIcon && (
        <span className={buttonStyles.icon.right}>{rightIcon}</span>
      )}
    </button>
  );
};

export default Button; 