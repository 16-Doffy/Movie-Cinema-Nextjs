import { ReactNode } from 'react';

export interface Room {
  id: number;
  name: string;
  seats: number;
}

export interface ActionBarProps {
  search: string;
  onSearchChange: (value: string) => void;
}

export interface RoomsTableProps {
  rooms: Room[];
}

export interface PaginationProps {
  currentPage: number;
  filteredCount: number;
  totalCount: number;
}

export interface StatsCardProps {
  icon: React.ReactNode;
  title: string;
  value: number | string;
}