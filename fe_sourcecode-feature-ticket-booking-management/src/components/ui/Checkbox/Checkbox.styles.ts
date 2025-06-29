import { CheckboxSize } from './Checkbox.types';

const baseStyles = 'rounded border-gray-300 text-primary-600 focus:ring-primary-500 transition-colors';

const sizes: Record<CheckboxSize, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6'
};

const errorStyles = 'border-red-300 text-red-600 focus:ring-red-500';

const disabledStyles = 'opacity-50 cursor-not-allowed';

const fullWidthStyles = 'w-full';

const labelStyles = 'ml-2 text-sm font-medium text-gray-700';

const errorMessageStyles = 'mt-1 text-sm text-red-600';

const wrapperStyles = 'flex items-start';

export const checkboxStyles = {
  base: baseStyles,
  sizes,
  error: errorStyles,
  disabled: disabledStyles,
  fullWidth: fullWidthStyles,
  label: labelStyles,
  errorMessage: errorMessageStyles,
  wrapper: wrapperStyles
}; 