import {api} from './api';

export type NotificationPrefs = {
  email: boolean;
  push: boolean;
  sound: boolean;
};

export type Preferences = {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: NotificationPrefs;
  timezone: string;
};

export type PreferencesUpdate = Partial<{
  theme: Preferences['theme'];
  language: string;
  notifications: Partial<NotificationPrefs>;
  timezone: string;
}>;

export const preferencesApi = {
  get: async (): Promise<Preferences> => {
    const res = await api.get<{data: Preferences}>('/preferences');
    return res.data;
  },

  update: async (data: PreferencesUpdate): Promise<Preferences> => {
    const res = await api.patch<{data: Preferences}>('/preferences', data);
    return res.data;
  },

  replace: async (data: Preferences): Promise<Preferences> => {
    const res = await api.put<{data: Preferences}>('/preferences', data);
    return res.data;
  },

  reset: async (): Promise<void> => {
    await api.delete('/preferences');
  },
};
