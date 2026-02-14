import { api } from "./api";

export interface Room {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  homeId: string;
  createdAt: string;
  _count?: {
    devices: number;
  };
}

export interface CreateRoomDto {
  name: string;
  description?: string;
  icon?: string;
}

export const roomsApi = {
  getAll: async (): Promise<Room[]> => {
    const response = await api.get("/rooms");
    return Array.isArray(response.data)
      ? response.data
      : response.data?.data || [];
  },

  getById: async (id: string): Promise<Room> => {
    const response = await api.get(`/rooms/${id}`);
    return response.data?.data || response.data;
  },

  create: async (data: CreateRoomDto): Promise<Room> => {
    const response = await api.post("/rooms", data);
    return response.data?.data || response.data;
  },

  update: async (id: string, data: Partial<CreateRoomDto>): Promise<Room> => {
    const response = await api.put(`/rooms/${id}`, data);
    return response.data?.data || response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/rooms/${id}`);
  },
};
