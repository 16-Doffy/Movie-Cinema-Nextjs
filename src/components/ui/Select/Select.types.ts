import { SelectHTMLAttributes } from 'react';

export type SelectVariant = 'outline' | 'filled' | 'flushed';
export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  variant?: SelectVariant;
  size?: SelectSize;
  label?: string;
  error?: string;
  options: SelectOption[];
  fullWidth?: boolean;
} 