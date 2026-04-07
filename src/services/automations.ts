import {api} from './api';

export type RuleType = 'automation' | 'alert' | 'optimization';
export type TriggerType =
  | 'sensor_value'
  | 'time_schedule'
  | 'device_state'
  | 'energy_threshold';
export type ActionType =
  | 'control_device'
  | 'send_notification'
  | 'create_alarm'
  | 'log_event';

export type AIRule = {
  id: number;
  name: string;
  description: string | null;
  type: RuleType;
  conditions: {
    trigger: TriggerType;
    deviceId?: number;
    operator?: string;
    value?: number | string | boolean;
    schedule?: string;
  };
  actions: {
    actionType: ActionType;
    deviceId?: number;
    command?: string;
    message?: string;
    severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  };
  isActive: boolean;
  priority: number;
  executionCount: number;
  lastExecutedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateRuleDto = {
  name: string;
  description?: string;
  type: RuleType;
  conditions: AIRule['conditions'];
  actions: AIRule['actions'];
  priority?: number;
};

export const automationsApi = {
  list: async (type?: RuleType | 'all'): Promise<AIRule[]> => {
    const res = await api.get<{data: AIRule[]}>('/ai/rules', {
      params: {type: type ?? 'all'},
    });
    return res.data ?? [];
  },

  create: async (data: CreateRuleDto): Promise<AIRule> => {
    const res = await api.post<{data: AIRule}>('/ai/rules', data);
    return res.data;
  },

  update: async (
    id: number,
    data: Partial<CreateRuleDto> & {isActive?: boolean},
  ): Promise<AIRule> => {
    const res = await api.patch<{data: AIRule}>(`/ai/rules/${id}`, data);
    return res.data;
  },

  toggle: async (id: number, isActive: boolean): Promise<AIRule> => {
    const res = await api.patch<{data: AIRule}>(`/ai/rules/${id}`, {isActive});
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/ai/rules/${id}`);
  },
};
