import { api } from "./api";

export interface Device {
  id: string;
  name: string;
  type: string;
  status: "online" | "offline";
  state: any;
  roomId: string | null;
  room?: {
    id: string;
    name: string;
  };
  lastSeen: string;
  createdAt: string;
}

export interface DeviceControl {
  action: string;
  value?: any;
}

export const devicesApi = {
  getAll: async (): Promise<Device[]> => {
    const response = await api.get("/devices");
    return response.data;
  },

  getById: async (id: string): Promise<Device> => {
    const response = await api.get(`/devices/${id}`);
    return response.data;
  },

  control: async (id: string, control: DeviceControl): Promise<Device> => {
    const response = await api.post(`/devices/${id}/control`, control);
    return response.data;
  },

  getHistory: async (id: string, limit = 50) => {
    const response = await api.get(`/devices/${id}/history`, {
      params: { limit },
    });
    return response.data;
  },
};
