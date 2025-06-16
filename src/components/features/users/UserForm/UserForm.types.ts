import { User } from '@/types/user';

export interface UserFormProps {
  user?: User;
  onSubmit: (user: Partial<User>) => void;
  onCancel: () => void;
  isLoading?: boolean;
  error?: string;
} 