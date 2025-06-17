import { TextareaHTMLAttributes } from 'react';

export type TextareaVariant = 'outline' | 'filled' | 'flushed';
export type TextareaSize = 'sm' | 'md' | 'lg';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: TextareaVariant;
  size?: TextareaSize;
  label?: string;
  error?: string;
  fullWidth?: boolean;
} 