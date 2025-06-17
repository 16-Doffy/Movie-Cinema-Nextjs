export interface CinemaRoom {
  id: string;
  name: string;
  capacity: number;
  rows: number;
  columns: number;
  status: 'active' | 'maintenance' | 'inactive';
  features: string[];
}

export interface CinemaRoomListProps {
  rooms: CinemaRoom[];
  onEdit: (room: CinemaRoom) => void;
  onDelete: (roomId: string) => void;
  isLoading?: boolean;
  error?: string;
} 