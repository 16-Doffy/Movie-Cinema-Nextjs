import { User } from '@/types/user';

export interface UserProfileProps {
  user: User;
  onUpdate: (user: Partial<User>) => void;
  isLoading?: boolean;
  error?: string;
} 