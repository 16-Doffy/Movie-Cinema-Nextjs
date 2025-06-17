import { ButtonVariant, ButtonSize } from './Button.types';

const baseStyles = 'inline-flex items-center justify-center font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500',
  secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-500',
  outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-primary-500',
  ghost: 'text-gray-700 hover:bg-gray-100 focus:ring-gray-500',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
};

const sizes: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg'
};

const disabledStyles = 'opacity-50 cursor-not-allowed';

const loadingStyles = 'relative text-transparent transition-none hover:text-transparent';

const iconStyles = {
  left: 'mr-2',
  right: 'ml-2'
};

const fullWidthStyles = 'w-full';

export const buttonStyles = {
  base: baseStyles,
  variants,
  sizes,
  disabled: disabledStyles,
  loading: loadingStyles,
  icon: iconStyles,
  fullWidth: fullWidthStyles
}; 