import React from 'react';
import { SelectProps } from './Select.types';
import { selectStyles } from './Select.styles';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

const Select: React.FC<SelectProps> = ({
  variant = 'outline',
  size = 'md',
  label,
  error,
  options,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}) => {
  const baseClassName = selectStyles.base;
  const variantClassName = selectStyles.variants[variant];
  const sizeClassName = selectStyles.sizes[size];
  const errorClassName = error ? selectStyles.error : '';
  const disabledClassName = disabled ? selectStyles.disabled : '';
  const fullWidthClassName = fullWidth ? selectStyles.fullWidth : '';

  const selectClassName = [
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
      {label && <label className={selectStyles.label}>{label}</label>}
      <div className={selectStyles.wrapper}>
        <select
          className={selectClassName}
          disabled={disabled}
          {...props}
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        <div className={selectStyles.icon}>
          <ChevronDownIcon className="h-5 w-5 text-gray-400" />
        </div>
      </div>
      {error && <p className={selectStyles.errorMessage}>{error}</p>}
    </div>
  );
};

export default Select; 