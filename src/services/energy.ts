import { api } from './api';

export type EnergyStats = {
  totalDevices: number;
  totalUsageToday: number;
  totalUsageMonth: number;
  estimatedCost: number;
  activePredictions: number;
};

export type DeviceEnergy = {
  deviceId: number;
  deviceName: string;
  deviceType: string;
  currentPower: number | null;
  todayUsage: number;
  monthUsage: number;
  cost: number;
  trend: 'up' | 'down' | 'stable';
  lastUpdate: string;
};

export type EnergyPrediction = {
  id: number;
  deviceId: number;
  deviceName: string;
  predictedUsage: number;
  confidence: number;
  predictionDate: string;
  createdAt: string;
};

export type EnergyUsageHistory = {
  deviceId: number;
  deviceName: string;
  timestamp: string;
  energyKwh: number;
  powerW: number;
  voltageV: number;
  currentA: number;
};

export type EnergyUsageParams = {
  deviceIds?: number[]; // empty or undefined = all devices
  from?: string; // ISO date
  to?: string; // ISO date
  period?: 'today' | 'date' | 'month' | 'year';
};

export type PLNTariff = {
  key: string;
  golongan: string;
  daya: string;
  tarif: number; // 0 = belum diset admin
  description: string;
};

export type HomeTariff = {
  homeId: number;
  homeName: string;
  selectedTariffKey: string | null;
  tariff: PLNTariff | null;
  costPerKwh: number;
};

// Daftar golongan PLN — statis, tidak perlu API
export const PLN_TARIFF_LIST: PLNTariff[] = [
  {
    key: 'R1_450VA',
    golongan: 'R-1/TR',
    daya: '450 VA',
    tarif: 0,
    description: 'Rumah Tangga 450 VA (Subsidi)',
  },
  {
    key: 'R1_900VA',
    golongan: 'R-1/TR',
    daya: '900 VA',
    tarif: 0,
    description: 'Rumah Tangga 900 VA (Subsidi)',
  },
  {
    key: 'R1_900RTM',
    golongan: 'R-1/TR',
    daya: '900 VA RTM',
    tarif: 0,
    description: 'Rumah Tangga 900 VA (Non-Subsidi)',
  },
  {
    key: 'R1_1300VA',
    golongan: 'R-1/TR',
    daya: '1.300 VA',
    tarif: 0,
    description: 'Rumah Tangga 1.300 VA',
  },
  {
    key: 'R1_2200VA',
    golongan: 'R-1/TR',
    daya: '2.200 VA',
    tarif: 0,
    description: 'Rumah Tangga 2.200 VA',
  },
  {
    key: 'R2_3500VA',
    golongan: 'R-2/TR',
    daya: '3.500–5.500 VA',
    tarif: 0,
    description: 'Rumah Tangga 3.500–5.500 VA',
  },
  {
    key: 'R3_6600VA',
    golongan: 'R-3/TR',
    daya: '6.600 VA ke atas',
    tarif: 0,
    description: 'Rumah Tangga 6.600 VA ke atas',
  },
  {
    key: 'B1_TR',
    golongan: 'B-1/TR',
    daya: '450–5.500 VA',
    tarif: 0,
    description: 'Bisnis Kecil 450–5.500 VA',
  },
  {
    key: 'B2_TR',
    golongan: 'B-2/TR',
    daya: '6.600 VA–200 kVA',
    tarif: 0,
    description: 'Bisnis Menengah 6.600 VA–200 kVA',
  },
  {
    key: 'B3_TM',
    golongan: 'B-3/TM',
    daya: '> 200 kVA',
    tarif: 0,
    description: 'Bisnis Besar > 200 kVA',
  },
  {
    key: 'I1_TR',
    golongan: 'I-1/TR',
    daya: '450–14 kVA',
    tarif: 0,
    description: 'Industri Kecil 450–14 kVA',
  },
  {
    key: 'I2_TR',
    golongan: 'I-2/TR',
    daya: '14–200 kVA',
    tarif: 0,
    description: 'Industri Menengah 14–200 kVA',
  },
  {
    key: 'I3_TM',
    golongan: 'I-3/TM',
    daya: '> 200 kVA',
    tarif: 0,
    description: 'Industri Besar > 200 kVA',
  },
  {
    key: 'S2_TR',
    golongan: 'S-2/TR',
    daya: '450–200 kVA',
    tarif: 0,
    description: 'Sosial Menengah',
  },
  {
    key: 'S3_TM',
    golongan: 'S-3/TM',
    daya: '> 200 kVA',
    tarif: 0,
    description: 'Sosial Besar',
  },
];

export const energyApi = {
  getTariffs: async (): Promise<PLNTariff[]> => {
    return PLN_TARIFF_LIST;
  },

  getStats: async (): Promise<EnergyStats> => {
    const res = await api.get<{ data: EnergyStats }>('/energy/stats');
    return res.data;
  },

  getDevices: async (): Promise<DeviceEnergy[]> => {
    const res = await api.get<{ data: { devices: DeviceEnergy[] } }>(
      '/energy/devices',
    );
    return res.data?.devices ?? [];
  },

  getPredictions: async (): Promise<EnergyPrediction[]> => {
    const res = await api.get<{ data: { predictions: EnergyPrediction[] } }>(
      '/energy/predictions',
    );
    return res.data?.predictions ?? [];
  },

  getCost: async (): Promise<{
    costPerKwh: number;
    currency: string;
    selectedTariffKey: string | null;
    tariffDescription: string | null;
    tariffNotSet: boolean;
  }> => {
    const res = await api.get<{
      data: {
        costPerKwh: number;
        currency: string;
        selectedTariffKey: string | null;
        tariffDescription: string | null;
        tariffNotSet: boolean;
      };
    }>('/energy-cost');
    return (
      res.data ?? {
        costPerKwh: 0,
        currency: 'IDR',
        selectedTariffKey: null,
        tariffDescription: null,
        tariffNotSet: false,
      }
    );
  },

  getHomeTariff: async (homeId: number): Promise<HomeTariff> => {
    const res = await api.get<{ data: HomeTariff }>(`/homes/${homeId}/tariff`);
    return res.data;
  },

  setHomeTariff: async (homeId: number, tariffKey: string): Promise<void> => {
    await api.put(`/homes/${homeId}/tariff`, { tariffKey });
  },

  removeHomeTariff: async (homeId: number): Promise<void> => {
    await api.delete(`/homes/${homeId}/tariff`);
  },

  getUsageHistory: async (
    params: EnergyUsageParams,
  ): Promise<EnergyUsageHistory[]> => {
    const queryParams = new URLSearchParams();
    if (params.deviceIds && params.deviceIds.length > 0) {
      queryParams.append('deviceIds', params.deviceIds.join(','));
    }
    if (params.from) queryParams.append('from', params.from);
    if (params.to) queryParams.append('to', params.to);
    if (params.period) queryParams.append('period', params.period);

    const res = await api.get<{ data: EnergyUsageHistory[] }>(
      `/energy/usage?${queryParams.toString()}`,
    );
    return res.data ?? [];
  },
};
