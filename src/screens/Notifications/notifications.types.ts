import {AlarmStatus} from '@/services/alarms';

export type NotifTab = 'notifications' | 'alarms';

export const NOTIF_TABS: {key: NotifTab; label: string}[] = [
  {key: 'notifications', label: 'Notifikasi'},
  {key: 'alarms', label: 'Alarm'},
];

export const ALARM_FILTERS: {label: string; value: AlarmStatus | 'ALL'}[] = [
  {label: 'Semua', value: 'ALL'},
  {label: 'Baru', value: 'OPEN'},
  {label: 'Diakui', value: 'ACKED'},
  {label: 'Selesai', value: 'RESOLVED'},
];
