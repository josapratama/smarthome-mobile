import {api} from './api';
import {homesApi} from './homes';

export type AlarmSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AlarmStatus = 'OPEN' | 'ACKED' | 'RESOLVED';
export type AlarmSource = 'DEVICE' | 'BACKEND' | 'AI' | 'USER';

export type Alarm = {
  id: number;
  deviceId: number;
  homeId: number;
  type: string;
  message: string;
  severity: AlarmSeverity;
  source: AlarmSource;
  status: AlarmStatus;
  acknowledgedAt: string | null;
  acknowledgedBy: number | null;
  resolvedAt: string | null;
  resolvedBy: number | null;
  triggeredAt: string;
};

let cachedHomeId: number | null = null;

async function getHomeId(): Promise<number> {
  if (cachedHomeId !== null) return cachedHomeId;
  const homes = await homesApi.list();
  if (!homes.length) throw new Error('No homes found');
  cachedHomeId = homes[0].id;
  return cachedHomeId;
}

export const alarmsApi = {
  list: async (params?: {
    status?: AlarmStatus;
    limit?: number;
  }): Promise<Alarm[]> => {
    const homeId = await getHomeId();
    const res = await api.get<{data: Alarm[]}>(`/homes/${homeId}/alarms`, {
      params,
    });
    return res.data ?? [];
  },

  acknowledge: async (alarmId: number): Promise<Alarm> => {
    const homeId = await getHomeId();
    const res = await api.post<{data: Alarm}>(
      `/homes/${homeId}/alarms/${alarmId}/ack`,
    );
    return res.data;
  },

  resolve: async (alarmId: number): Promise<Alarm> => {
    const homeId = await getHomeId();
    const res = await api.post<{data: Alarm}>(
      `/homes/${homeId}/alarms/${alarmId}/resolve`,
    );
    return res.data;
  },

  clearCache: () => {
    cachedHomeId = null;
  },
};
