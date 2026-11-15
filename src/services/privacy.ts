import {api} from './api';

export type PrivacySettings = {
  profileVisibility: 'PUBLIC' | 'FRIENDS' | 'PRIVATE';
  showOnlineStatus: boolean;
  showLocation: boolean;
  showActivity: boolean;
  allowFriendRequests: boolean;
  allowMessages: boolean;
  dataCollection: boolean;
  analyticsTracking: boolean;
  updatedAt: string;
};

export type PrivacySettingsUpdate = Partial<Omit<PrivacySettings, 'updatedAt'>>;

export const privacyApi = {
  getSettings: async (): Promise<PrivacySettings> => {
    const res = await api.get<{success: boolean; data: PrivacySettings}>(
      '/privacy/settings',
    );
    return res.data;
  },

  updateSettings: async (
    data: PrivacySettingsUpdate,
  ): Promise<PrivacySettings> => {
    const res = await api.patch<{success: boolean; data: PrivacySettings}>(
      '/privacy/settings',
      data,
    );
    return res.data;
  },

  downloadData: async (): Promise<any> => {
    const res = await api.get<{success: boolean; data: any}>(
      '/privacy/download-data',
    );
    return res.data;
  },

  deleteData: async (): Promise<void> => {
    await api.delete('/privacy/delete-data');
  },
};
