import { api } from "./api";

export interface Scene {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  actions: any[];
  homeId: string;
  createdAt: string;
}

export interface CreateSceneDto {
  name: string;
  description?: string;
  icon?: string;
  actions: any[];
}

// TODO: Backend doesn't have scenes endpoint yet
// Return empty array for now
export const scenesApi = {
  getAll: async (): Promise<Scene[]> => {
    // Mock data - backend endpoint not implemented yet
    return [];
  },

  getById: async (id: string): Promise<Scene> => {
    const response = await api.get(`/scenes/${id}`);
    return response.data?.data || response.data;
  },

  create: async (data: CreateSceneDto): Promise<Scene> => {
    const response = await api.post("/scenes", data);
    return response.data?.data || response.data;
  },

  update: async (id: string, data: Partial<CreateSceneDto>): Promise<Scene> => {
    const response = await api.put(`/scenes/${id}`, data);
    return response.data?.data || response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/scenes/${id}`);
  },

  execute: async (id: string): Promise<void> => {
    await api.post(`/scenes/${id}/execute`);
  },
};
