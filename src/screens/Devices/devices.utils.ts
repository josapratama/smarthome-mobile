import { DeviceType, ChannelType } from '@/services/devices';

export const DEVICE_TYPE_CONFIG: Record<
  DeviceType,
  { icon: string; color: string; label: string }
> = {
  LIGHT: { icon: 'lightbulb', color: '#f59e0b', label: 'Lampu' },
  FAN: { icon: 'fan', color: '#06b6d4', label: 'Kipas' },
  BELL: { icon: 'bell', color: '#8b5cf6', label: 'Bel' },
  DOOR: { icon: 'door', color: '#10b981', label: 'Pintu' },
  SENSOR_NODE: { icon: 'chip', color: '#3b82f6', label: 'Sensor' },
  POWER_METER: {
    icon: 'lightning-bolt',
    color: '#ef4444',
    label: 'Power Meter',
  },
  ENERGY_MONITOR: {
    icon: 'meter-electric',
    color: '#f97316',
    label: 'Monitor Energi',
  },
  OTHER: { icon: 'devices', color: '#64748b', label: 'Lainnya' },
};

export const CHANNEL_TYPE_CONFIG: Record<
  ChannelType,
  { icon: string; label: string }
> = {
  RELAY: { icon: 'toggle-switch', label: 'Relay' },
  SENSOR: { icon: 'thermometer', label: 'Sensor' },
  DIMMER: { icon: 'brightness-6', label: 'Dimmer' },
  SERVO: { icon: 'rotate-right', label: 'Servo' },
  RGB_LED: { icon: 'led-strip', label: 'RGB LED' },
  ANALOG_IN: { icon: 'sine-wave', label: 'Analog In' },
  DIGITAL_IN: { icon: 'electric-switch', label: 'Digital In' },
};

export const formatLastSeen = (lastSeenAt: string | null): string => {
  if (!lastSeenAt) return 'Tidak diketahui';
  const diff = Date.now() - new Date(lastSeenAt).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  if (m < 1) return 'Baru saja';
  if (m < 60) return `${m} menit lalu`;
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
};
