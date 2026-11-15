import {api} from './api';

export type UpdateProfilePayload = {
  username?: string;
  email?: string;
};

export type ProfileUser = {
  id: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  avatarUrl?: string | null;
};

export const profileApi = {
  update: async (data: UpdateProfilePayload): Promise<ProfileUser> => {
    const res = await api.patch<{data: ProfileUser}>('/profile', data);
    return res.data;
  },

  changePassword: async (
    oldPassword: string,
    newPassword: string,
  ): Promise<void> => {
    await api.post('/change-password', {oldPassword, newPassword});
  },

  uploadAvatar: async (
    imagePath: string,
    mimeType: string,
  ): Promise<string> => {
    const formData = new FormData();
    const filename = imagePath.split('/').pop() ?? 'avatar.jpg';
    formData.append('avatar', {
      uri: imagePath,
      type: mimeType,
      name: filename,
    } as any);

    const res = await api.post<{data: {avatarUrl: string}}>(
      '/profile/avatar',
      formData,
      {headers: {'Content-Type': 'multipart/form-data'}},
    );
    return res.data.avatarUrl;
  },

  deleteAvatar: async (): Promise<void> => {
    await api.delete('/profile/avatar');
  },
};
