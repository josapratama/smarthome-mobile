import { api } from "./api";
import { homesApi } from "./homes";

export interface Room {
  id: number;
  name: string;
  homeId: number;
  createdAt: string;
  deletedAt?: string | null;
}

export interface CreateRoomDto {
  name: string;
}

// Cache for homeId to avoid repeated API calls
let cachedHomeId: number | null = null;

async function getHomeId(): Promise<number> {
  if (cachedHomeId !== null) {
    return cachedHomeId;
  }

  const homes = await homesApi.getAll();
  if (homes.length === 0) {
    throw new Error("No homes found. Please create a home first.");
  }

  cachedHomeId = homes[0].id;
  return cachedHomeId;
}

export const roomsApi = {
  getAll: async (): Promise<Room[]> => {
    const homeId = await getHomeId();
    const response = await api.get(`/homes/${homeId}/rooms`);
    return Array.isArray(response.data)
      ? response.data
      : response.data?.data || [];
  },

  getById: async (id: number): Promise<Room> => {
    const response = await api.get(`/rooms/${id}`);
    return response.data?.data || response.data;
  },

  create: async (data: CreateRoomDto): Promise<Room> => {
    const homeId = await getHomeId();
    const response = await api.post(`/homes/${homeId}/rooms`, data);
    return response.data?.data || response.data;
  },

  update: async (id: number, data: Partial<CreateRoomDto>): Promise<Room> => {
    const response = await api.patch(`/rooms/${id}`, data);
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/rooms/${id}`);
  },

  // Clear cache when needed (e.g., after logout)
  clearCache: () => {
    cachedHomeId = null;
  },
};
