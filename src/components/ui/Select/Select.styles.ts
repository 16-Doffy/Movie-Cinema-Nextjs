import { SelectVariant, SelectSize } from './Select.types';

const baseStyles = 'block w-full rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors appearance-none';

const variants: Record<SelectVariant, string> = {
  outline: 'border border-gray-300 focus:border-primary-500 focus:ring-primary-500',
  filled: 'bg-gray-100 border border-transparent focus:bg-white focus:border-primary-500 focus:ring-primary-500',
  flushed: 'border-b-2 border-gray-300 rounded-none focus:border-primary-500 focus:ring-0'
};

const sizes: Record<SelectSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg'
};

const errorStyles = 'border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500';

const disabledStyles = 'bg-gray-100 cursor-not-allowed';

const fullWidthStyles = 'w-full';

const labelStyles = 'block text-sm font-medium text-gray-700 mb-1';

const errorMessageStyles = 'mt-1 text-sm text-red-600';

const wrapperStyles = 'relative';

const iconStyles = 'absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none';

export const selectStyles = {
  base: baseStyles,
  variants,
  sizes,
  error: errorStyles,
  disabled: disabledStyles,
  fullWidth: fullWidthStyles,
  label: labelStyles,
  errorMessage: errorMessageStyles,
  wrapper: wrapperStyles,
  icon: iconStyles
}; 