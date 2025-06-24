export type DropdownPosition = 'left' | 'right';

export interface DropdownItem {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  divider?: boolean;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  position?: DropdownPosition;
  className?: string;
} 

export interface FilterDropdownProps {
  filterStatus: string;
  setFilterStatus: (status: string) => void;
}
