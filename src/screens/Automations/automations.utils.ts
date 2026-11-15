import {TriggerType, ActionType, RuleType} from '@/services/automations';

export const TRIGGER_LABELS: Record<
  TriggerType,
  {label: string; icon: string}
> = {
  sensor_value: {label: 'Nilai Sensor', icon: 'thermometer'},
  time_schedule: {label: 'Jadwal Waktu', icon: 'clock-outline'},
  device_state: {label: 'Status Device', icon: 'toggle-switch'},
  energy_threshold: {label: 'Batas Energi', icon: 'lightning-bolt'},
};

export const ACTION_LABELS: Record<ActionType, {label: string; icon: string}> =
  {
    control_device: {label: 'Kontrol Device', icon: 'remote'},
    send_notification: {label: 'Kirim Notifikasi', icon: 'bell'},
    create_alarm: {label: 'Buat Alarm', icon: 'alert'},
    log_event: {label: 'Catat Event', icon: 'text-box'},
  };

export const TYPE_CONFIG: Record<
  RuleType,
  {label: string; color: string; icon: string}
> = {
  automation: {label: 'Otomasi', color: '#3b82f6', icon: 'robot'},
  alert: {label: 'Peringatan', color: '#ef4444', icon: 'alert-circle'},
  optimization: {label: 'Optimasi', color: '#10b981', icon: 'chart-line'},
};

export const formatLastRun = (lastExecutedAt: string | null): string => {
  if (!lastExecutedAt) return 'Belum pernah';
  const diff = Date.now() - new Date(lastExecutedAt).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1) return 'Baru saja';
  if (m < 60) return `${m} menit lalu`;
  if (h < 24) return `${h} jam lalu`;
  return `${d} hari lalu`;
};
