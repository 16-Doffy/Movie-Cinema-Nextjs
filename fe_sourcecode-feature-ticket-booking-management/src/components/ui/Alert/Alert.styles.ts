import { AlertVariant } from './Alert.types';

const baseStyles = 'rounded-md p-4';

const variants: Record<AlertVariant, string> = {
  info: 'bg-blue-50 text-blue-800',
  success: 'bg-green-50 text-green-800',
  warning: 'bg-yellow-50 text-yellow-800',
  error: 'bg-red-50 text-red-800'
};

const titleStyles = 'text-sm font-medium';

const messageStyles = 'mt-2 text-sm';

const closeButtonStyles = 'ml-auto pl-3';

const wrapperStyles = 'flex';

export const alertStyles = {
  base: baseStyles,
  variants,
  title: titleStyles,
  message: messageStyles,
  closeButton: closeButtonStyles,
  wrapper: wrapperStyles
}; 