import React from 'react';
import { cn } from '@/lib/utils';
import { InputProps } from './Input.types';
import { inputStyles } from './Input.styles';

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      isLoading,
      leftIcon,
      rightIcon,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <div className={inputStyles.container}>
        {label && <label className={inputStyles.label}>{label}</label>}
        <div className="relative">
          {leftIcon && (
            <div className={cn(inputStyles.iconContainer, inputStyles.leftIcon)}>
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              inputStyles.input,
              leftIcon && inputStyles.withLeftIcon,
              rightIcon && inputStyles.withRightIcon,
              isLoading && inputStyles.loading,
              className
            )}
            disabled={disabled || isLoading}
            {...props}
          />
          {rightIcon && (
            <div className={cn(inputStyles.iconContainer, inputStyles.rightIcon)}>
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className={inputStyles.error}>{error}</p>}
        {helperText && !error && (
          <p className={inputStyles.helperText}>{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input; 