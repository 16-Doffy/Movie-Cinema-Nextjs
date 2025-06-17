import { buildUrl, fetcher, handleApiError } from '../utils';
import { User } from '../types';

export const usersApi = {
  getProfile: async (): Promise<User | undefined> => {
    try {
      return await fetcher(buildUrl('/users/profile'));
    } catch (error) {
      handleApiError(error);
    }
  },

  updateProfile: async (data: Partial<User>): Promise<User | undefined> => {
    try {
      return await fetcher(buildUrl('/users/profile'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string } | undefined> => {
    try {
      return await fetcher(buildUrl('/users/change-password'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  uploadAvatar: async (file: File): Promise<{ imageUrl: string } | undefined> => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      return await fetcher(buildUrl('/users/avatar'), {
        method: 'POST',
        body: formData
      });
    } catch (error) {
      handleApiError(error);
    }
  }
};