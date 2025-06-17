import { InputVariant, InputSize } from './Input.types';

const baseStyles = 'block w-full rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors';

const variants: Record<InputVariant, string> = {
  outline: 'border border-gray-300 focus:border-primary-500 focus:ring-primary-500',
  filled: 'bg-gray-100 border border-transparent focus:bg-white focus:border-primary-500 focus:ring-primary-500',
  flushed: 'border-b-2 border-gray-300 rounded-none focus:border-primary-500 focus:ring-0'
};

const sizes: Record<InputSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg'
};

const errorStyles = 'border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500';

const disabledStyles = 'bg-gray-100 cursor-not-allowed';

const iconStyles = {
  left: 'pl-10',
  right: 'pr-10'
};

const fullWidthStyles = 'w-full';

const labelStyles = 'block text-sm font-medium text-gray-700 mb-1';

const errorMessageStyles = 'mt-1 text-sm text-red-600';

export const inputStyles = {
  base: baseStyles,
  variants,
  sizes,
  error: errorStyles,
  disabled: disabledStyles,
  icon: iconStyles,
  fullWidth: fullWidthStyles,
  label: labelStyles,
  errorMessage: errorMessageStyles
}; 