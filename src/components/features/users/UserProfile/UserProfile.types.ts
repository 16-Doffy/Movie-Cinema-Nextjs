import { User } from '@/api/types';

export interface UserProfileProps {
  user: User;
  onUpdate: (user: Partial<User>) => void;
  isLoading?: boolean;
  error?: string;
} 