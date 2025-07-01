import { ReactNode } from 'react';

export interface UserProfileData {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: string;
  address: string;
  identityCard: string;
}

export interface UserProfileProps {
  profile: UserProfileData;
  isEditing: boolean;
  isSidebarOpen: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onEditClick: () => void;
}

export interface ProfileLayoutProps {
  children: ReactNode;
}