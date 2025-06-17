import React from 'react';
import { CheckboxProps } from './Checkbox.types';
import { checkboxStyles } from './Checkbox.styles';

const Checkbox: React.FC<CheckboxProps> = ({
  size = 'md',
  label,
  error,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}) => {
  const baseClassName = checkboxStyles.base;
  const sizeClassName = checkboxStyles.sizes[size];
  const errorClassName = error ? checkboxStyles.error : '';
  const disabledClassName = disabled ? checkboxStyles.disabled : '';
  const fullWidthClassName = fullWidth ? checkboxStyles.fullWidth : '';

  const checkboxClassName = [
    baseClassName,
    sizeClassName,
    errorClassName,
    disabledClassName,
    fullWidthClassName,
    className
  ].join(' ');

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      <div className={checkboxStyles.wrapper}>
        <input
          type="checkbox"
          className={checkboxClassName}
          disabled={disabled}
          {...props}
        />
        {label && <label className={checkboxStyles.label}>{label}</label>}
      </div>
      {error && <p className={checkboxStyles.errorMessage}>{error}</p>}
    </div>
  );
};

export default Checkbox; 