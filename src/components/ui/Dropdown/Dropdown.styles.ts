import { DropdownPosition } from './Dropdown.types';

const baseStyles = 'absolute z-50 mt-2 w-56 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none';

const positions: Record<DropdownPosition, string> = {
  left: 'left-0',
  right: 'right-0'
};

const itemStyles = 'block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100';

const disabledItemStyles = 'block w-full px-4 py-2 text-left text-sm text-gray-400 cursor-not-allowed';

const dividerStyles = 'my-1 border-t border-gray-100';

const iconStyles = 'mr-3 h-5 w-5 text-gray-400';

const wrapperStyles = 'relative inline-block text-left';

export const dropdownStyles = {
  base: baseStyles,
  positions,
  item: itemStyles,
  disabledItem: disabledItemStyles,
  divider: dividerStyles,
  icon: iconStyles,
  wrapper: wrapperStyles
}; 