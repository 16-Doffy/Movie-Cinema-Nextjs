import { ModalSize } from './Modal.types';

const baseStyles = 'fixed inset-0 z-50 overflow-y-auto';

const overlayStyles = 'fixed inset-0 bg-black bg-opacity-50 transition-opacity';

const containerStyles = 'flex min-h-screen items-center justify-center p-4 text-center';

const contentStyles = 'relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all';

const sizes: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-full'
};

const headerStyles = 'flex items-center justify-between border-b border-gray-200 px-4 py-3';

const titleStyles = 'text-lg font-medium text-gray-900';

const closeButtonStyles = 'rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2';

const bodyStyles = 'px-4 py-3';

const footerStyles = 'border-t border-gray-200 px-4 py-3';

export const modalStyles = {
  base: baseStyles,
  overlay: overlayStyles,
  container: containerStyles,
  content: contentStyles,
  sizes,
  header: headerStyles,
  title: titleStyles,
  closeButton: closeButtonStyles,
  body: bodyStyles,
  footer: footerStyles
}; 