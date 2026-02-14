import { api } from "./api";

export interface Home {
  id: number;
  name: string;
  ownerUserId: number;
  addressText?: string | null;
  city?: string | null;
  postalCode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHomeDto {
  name: string;
  ownerUserId: number;
  addressText?: string;
  city?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
}

export const homesApi = {
  getAll: async (): Promise<Home[]> => {
    const response = await api.get("/homes");
    return Array.isArray(response.data)
      ? response.data
      : response.data?.data || [];
  },

  getById: async (id: number): Promise<Home> => {
    const response = await api.get(`/homes/${id}`);
    return response.data?.data || response.data;
  },

  create: async (data: CreateHomeDto): Promise<Home> => {
    const response = await api.post("/homes", data);
    return response.data?.data || response.data;
  },

  update: async (id: number, data: Partial<CreateHomeDto>): Promise<Home> => {
    const response = await api.patch(`/homes/${id}`, data);
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/homes/${id}`);
  },
};
