import React from 'react';
import { TextareaProps } from './Textarea.types';
import { textareaStyles } from './Textarea.styles';

const Textarea: React.FC<TextareaProps> = ({
  variant = 'outline',
  size = 'md',
  label,
  error,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}) => {
  const baseClassName = textareaStyles.base;
  const variantClassName = textareaStyles.variants[variant];
  const sizeClassName = textareaStyles.sizes[size];
  const errorClassName = error ? textareaStyles.error : '';
  const disabledClassName = disabled ? textareaStyles.disabled : '';
  const fullWidthClassName = fullWidth ? textareaStyles.fullWidth : '';

  const textareaClassName = [
    baseClassName,
    variantClassName,
    sizeClassName,
    errorClassName,
    disabledClassName,
    fullWidthClassName,
    className
  ].join(' ');

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && <label className={textareaStyles.label}>{label}</label>}
      <textarea
        className={textareaClassName}
        disabled={disabled}
        {...props}
      />
      {error && <p className={textareaStyles.errorMessage}>{error}</p>}
    </div>
  );
};

export default Textarea; 