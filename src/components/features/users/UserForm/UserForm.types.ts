import { User } from '@/api/types';

export interface UserFormProps {
  user?: User;
  onSubmit: (user: Partial<User>) => void;
  onCancel: () => void;
  isLoading?: boolean;
  error?: string;
} 