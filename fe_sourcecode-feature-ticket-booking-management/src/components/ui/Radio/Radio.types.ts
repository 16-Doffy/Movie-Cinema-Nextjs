import { InputHTMLAttributes } from 'react';

export type RadioSize = 'sm' | 'md' | 'lg';

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: RadioSize;
  label?: string;
  error?: string;
  fullWidth?: boolean;
} 