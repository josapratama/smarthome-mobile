import { api } from "./api";

export interface Device {
  id: number;
  deviceName: string;
  deviceType: string;
  status: boolean;
  roomId: number | null;
  homeId: number;
  mqttClientId: string | null;
  deviceKey: string | null;
  capabilities: any;
  lastSeenAt: string | null;
  updatedAt: string;
  pairedByUserId: number;
}

export interface DeviceControl {
  action: string;
  value?: any;
}

export const devicesApi = {
  getAll: async (): Promise<Device[]> => {
    const response = await api.get("/devices");
    // Handle both array and object with data property
    return Array.isArray(response.data)
      ? response.data
      : response.data?.data || [];
  },

  getById: async (id: string): Promise<Device> => {
    const response = await api.get(`/devices/${id}`);
    return response.data?.data || response.data;
  },

  control: async (id: string, control: DeviceControl): Promise<Device> => {
    const response = await api.post(`/devices/${id}/control`, control);
    return response.data?.data || response.data;
  },

  getHistory: async (id: string, limit = 50) => {
    const response = await api.get(`/devices/${id}/history`, {
      params: { limit },
    });
    return response.data?.data || response.data;
  },
};
