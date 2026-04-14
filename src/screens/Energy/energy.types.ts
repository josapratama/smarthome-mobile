export type EnergyTab = 'overview' | 'devices' | 'predictions';

export const ENERGY_TABS: { key: EnergyTab; label: string; icon: string }[] = [
  { key: 'overview', label: 'Ringkasan', icon: 'chart-bar' },
  { key: 'devices', label: 'Perangkat', icon: 'devices' },
  { key: 'predictions', label: 'Prediksi AI', icon: 'robot' },
];

export type EnergyPeriod = 'today' | 'date' | 'month' | 'year';

export const ENERGY_PERIODS: { key: EnergyPeriod; label: string }[] = [
  { key: 'today', label: 'Hari Ini' },
  { key: 'date', label: 'Pilih Tanggal' },
  { key: 'month', label: 'Bulan Ini' },
  { key: 'year', label: 'Tahun Ini' },
];

export type EnergyChartData = {
  label: string;
  value: number;
  deviceId?: number;
  date?: string;
};

export type EnergyFilter = {
  period: EnergyPeriod;
  selectedDate?: Date;
  deviceIds: number[]; // empty = all devices
};
