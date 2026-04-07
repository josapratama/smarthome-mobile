import {api} from './api';

export type HomeSummary = {
  id: number;
  name: string;
  city: string | null;
  updatedAt: string;
  roleInHome: 'OWNER' | 'MEMBER' | 'GUEST';
  devicesOnline: number;
  devicesOffline: number;
  openAlarms: number;
};

export type DashboardData = {
  myHomesCount: number;
  pendingInvitesCount: number;
  homes: HomeSummary[];
};

export type HomeOverview = {
  home: {id: number; name: string; city: string | null; updatedAt: string};
  devices: {
    total: number;
    online: number;
    offline: number;
    byType: Record<string, number>;
    recentlySeen: {
      id: number;
      deviceName: string;
      deviceType: string;
      status: boolean;
      lastSeenAt: string | null;
      updatedAt: string;
    }[];
  };
  alarms: {
    openCount: number;
    bySeverity: Record<string, number>;
    latest: {
      id: number;
      deviceId: number;
      type: string;
      message: string;
      severity: string;
      status: string;
      triggeredAt: string;
    }[];
  };
  ota: {activeJobs: number; latestJobs: any[]};
};

export const dashboardApi = {
  getSummary: async (): Promise<DashboardData> => {
    const res = await api.get<{data: DashboardData}>('/dashboard');
    return res.data;
  },

  getHomeOverview: async (homeId: number): Promise<HomeOverview> => {
    const res = await api.get<{data: HomeOverview}>(
      `/homes/${homeId}/overview`,
    );
    return res.data;
  },
};
