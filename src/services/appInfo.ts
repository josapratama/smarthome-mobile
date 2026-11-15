import {api} from './api';

export type AppInfoItem = {
  key: string;
  value: string;
  displayOrder: number;
};

export type AppInfoGrouped = Record<string, AppInfoItem[]>;

export const appInfoApi = {
  getPublic: async (): Promise<AppInfoGrouped> => {
    const res = await api.get<{data: AppInfoGrouped}>('/app-info');
    return res.data;
  },
};
