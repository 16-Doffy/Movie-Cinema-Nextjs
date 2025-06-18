export interface CinemaRoomFormData {
  name: string;
  capacity: number;
  rows: number;
  columns: number;
  status: 'active' | 'maintenance' | 'inactive';
  features: string[];
}

export interface CinemaRoomFormProps {
  initialData?: CinemaRoomFormData;
  onSubmit: (data: CinemaRoomFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  error?: string;
} 