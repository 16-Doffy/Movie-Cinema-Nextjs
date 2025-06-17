const baseStyles = 'flex items-center justify-between';

const buttonStyles = 'relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md';

const activeButtonStyles = 'z-10 bg-primary-50 border-primary-500 text-primary-600';

const inactiveButtonStyles = 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50';

const disabledButtonStyles = 'bg-white border-gray-300 text-gray-300 cursor-not-allowed';

const listStyles = 'relative z-0 inline-flex rounded-md shadow-sm -space-x-px';

export const paginationStyles = {
  base: baseStyles,
  button: buttonStyles,
  activeButton: activeButtonStyles,
  inactiveButton: inactiveButtonStyles,
  disabledButton: disabledButtonStyles,
  list: listStyles
}; 