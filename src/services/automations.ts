import { api } from "./api";

export interface Automation {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  trigger: any;
  conditions?: any[];
  actions: any[];
  homeId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAutomationDto {
  name: string;
  description?: string;
  enabled?: boolean;
  trigger: any;
  conditions?: any[];
  actions: any[];
}

// TODO: Backend doesn't have automations endpoint yet
// Return empty array for now
export const automationsApi = {
  getAll: async (): Promise<Automation[]> => {
    // Mock data - backend endpoint not implemented yet
    return [];
  },

  getById: async (id: string): Promise<Automation> => {
    const response = await api.get(`/automations/${id}`);
    return response.data?.data || response.data;
  },

  create: async (data: CreateAutomationDto): Promise<Automation> => {
    const response = await api.post("/automations", data);
    return response.data?.data || response.data;
  },

  update: async (
    id: string,
    data: Partial<CreateAutomationDto>,
  ): Promise<Automation> => {
    const response = await api.put(`/automations/${id}`, data);
    return response.data?.data || response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/automations/${id}`);
  },

  toggle: async (id: string, enabled: boolean): Promise<Automation> => {
    const response = await api.patch(`/automations/${id}`, { enabled });
    return response.data?.data || response.data;
  },
};
