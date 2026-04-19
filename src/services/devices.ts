import { api } from './api';

export type DeviceType =
  | 'LIGHT'
  | 'FAN'
  | 'BELL'
  | 'DOOR'
  | 'SENSOR_NODE'
  | 'POWER_METER'
  | 'ENERGY_MONITOR'
  | 'OTHER';

export type SensorReading = {
  id: number;
  metric: string;
  valueNum: number | null;
  unit: string | null;
  timestamp: string;
};

export type Device = {
  id: number;
  deviceName: string;
  deviceType: DeviceType;
  status: boolean;
  roomId: number | null;
  homeId: number;
  mqttClientId: string | null;
  deviceKey: string | null;
  capabilities: any;
  lastSeenAt: string | null;
  updatedAt: string;
  pairedByUserId: number;
  sensorReadings?: SensorReading[];
};

export type ChannelType =
  | 'RELAY'
  | 'SENSOR'
  | 'DIMMER'
  | 'SERVO'
  | 'RGB_LED'
  | 'ANALOG_IN'
  | 'DIGITAL_IN';

export type Channel = {
  id: number;
  deviceId: number;
  channelNum: number;
  name: string;
  type: ChannelType;
  state: boolean;
  value: number | null;
  colorR: number | null;
  colorG: number | null;
  colorB: number | null;
  sensorType: string | null;
  unit: string | null;
  icon: string | null;
  isEnabled: boolean;
  order: number;
  updatedAt: string;
};

export type ChannelStatePayload = {
  state?: boolean;
  value?: number;
  colorR?: number;
  colorG?: number;
  colorB?: number;
};

export const devicesApi = {
  list: async (homeId?: number): Promise<Device[]> => {
    const res = await api.get<{ data: Device[] }>('/devices', {
      params: homeId ? { homeId } : undefined,
    });
    return res.data ?? [];
  },

  getById: async (id: number): Promise<Device> => {
    const res = await api.get<{ data: Device }>(`/devices/${id}`);
    return res.data;
  },

  getChannels: async (deviceId: number): Promise<Channel[]> => {
    const res = await api.get<{ data: { channels: Channel[] } }>(
      `/channels/device/${deviceId}`,
    );
    return res.data?.channels ?? [];
  },

  setChannelState: async (
    channelId: number,
    payload: ChannelStatePayload,
  ): Promise<void> => {
    await api.post(`/channels/${channelId}/state`, payload);
  },

  getChannelHistory: async (channelId: number, limit = 50) => {
    const res = await api.get<{ data: any[] }>(
      `/channels/${channelId}/history`,
      {
        params: { limit },
      },
    );
    return res.data ?? [];
  },

  update: async (
    id: number,
    data: { deviceName?: string; roomId?: number | null },
  ): Promise<Device> => {
    const res = await api.patch<{ data: Device }>(`/devices/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/devices/${id}`);
  },

  getByRoom: async (roomId: number): Promise<Device[]> => {
    const res = await api.get<{ data: Device[] }>(`/rooms/${roomId}/devices`);
    return res.data ?? [];
  },
};
