export type EnergyTab = 'overview' | 'devices' | 'predictions';

export const ENERGY_TABS: {key: EnergyTab; label: string; icon: string}[] = [
  {key: 'overview', label: 'Ringkasan', icon: 'chart-bar'},
  {key: 'devices', label: 'Perangkat', icon: 'devices'},
  {key: 'predictions', label: 'Prediksi AI', icon: 'robot'},
];
