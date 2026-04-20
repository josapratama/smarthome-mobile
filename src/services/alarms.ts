import { api } from './api';
import { homesApi } from './homes';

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

let cachedHomeIds: number[] | null = null;

async function getAllHomeIds(): Promise<number[]> {
  if (cachedHomeIds !== null) return cachedHomeIds;
  const homes = await homesApi.list();
  if (!homes.length) throw new Error('No homes found');
  cachedHomeIds = homes.map(h => h.id);
  return cachedHomeIds;
}

export const alarmsApi = {
  list: async (params?: {
    status?: AlarmStatus;
    limit?: number;
  }): Promise<Alarm[]> => {
    const homeIds = await getAllHomeIds();

    // Fetch dari semua home secara paralel lalu gabungkan
    const results = await Promise.all(
      homeIds.map(homeId =>
        api
          .get<{ data: Alarm[] }>(`/homes/${homeId}/alarms`, { params })
          .then(res => res.data ?? [])
          .catch(() => [] as Alarm[]),
      ),
    );

    // Gabungkan dan urutkan berdasarkan waktu terbaru
    const all = results.flat();
    all.sort(
      (a, b) =>
        new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime(),
    );
    return all;
  },

  acknowledge: async (alarmId: number, homeId: number): Promise<Alarm> => {
    const res = await api.post<{ data: Alarm }>(
      `/homes/${homeId}/alarms/${alarmId}/ack`,
    );
    return res.data;
  },

  resolve: async (alarmId: number, homeId: number): Promise<Alarm> => {
    const res = await api.post<{ data: Alarm }>(
      `/homes/${homeId}/alarms/${alarmId}/resolve`,
    );
    return res.data;
  },

  clearCache: () => {
    cachedHomeIds = null;
  },
};
