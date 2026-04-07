import {api} from './api';
import {homesApi} from './homes';

export interface Room {
  id: number;
  name: string;
  homeId: number;
  createdAt: string;
  deletedAt?: string | null;
}

let cachedHomeId: number | null = null;

async function getHomeId(): Promise<number> {
  if (cachedHomeId !== null) return cachedHomeId;
  const homes = await homesApi.list();
  if (!homes.length)
    throw new Error('No homes found. Please create a home first.');
  cachedHomeId = homes[0].id;
  return cachedHomeId;
}

export const roomsApi = {
  getAll: async (): Promise<Room[]> => {
    const homeId = await getHomeId();
    const res = await api.get<{data: Room[]}>(`/homes/${homeId}/rooms`);
    return res.data ?? [];
  },

  getById: async (id: number): Promise<Room> => {
    const res = await api.get<{data: Room}>(`/rooms/${id}`);
    return res.data;
  },

  create: async (data: {name: string}): Promise<Room> => {
    const homeId = await getHomeId();
    const res = await api.post<{data: Room}>(`/homes/${homeId}/rooms`, data);
    return res.data;
  },

  update: async (id: number, data: {name?: string}): Promise<Room> => {
    const res = await api.patch<{data: Room}>(`/rooms/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/rooms/${id}`);
  },

  clearCache: () => {
    cachedHomeId = null;
  },
};
