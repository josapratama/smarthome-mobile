import {AlarmSeverity, AlarmStatus} from '@/services/alarms';

export const getSeverityColor = (severity: AlarmSeverity): string => {
  switch (severity) {
    case 'CRITICAL':
      return '#ef4444';
    case 'HIGH':
      return '#f59e0b';
    case 'MEDIUM':
      return '#06b6d4';
    case 'LOW':
      return '#10b981';
  }
};

export const getSeverityIcon = (severity: AlarmSeverity): string => {
  switch (severity) {
    case 'CRITICAL':
      return 'alert-circle';
    case 'HIGH':
      return 'alert';
    case 'MEDIUM':
      return 'information';
    case 'LOW':
      return 'check-circle';
  }
};

export const getStatusBadge = (
  status: AlarmStatus,
): {label: string; color: string} => {
  switch (status) {
    case 'OPEN':
      return {label: 'Baru', color: '#ef4444'};
    case 'ACKED':
      return {label: 'Diakui', color: '#f59e0b'};
    case 'RESOLVED':
      return {label: 'Selesai', color: '#10b981'};
  }
};

export const formatRelativeTime = (dateString: string): string => {
  const diff = Date.now() - new Date(dateString).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1) return 'Baru saja';
  if (m < 60) return `${m} menit lalu`;
  if (h < 24) return `${h} jam lalu`;
  if (d < 7) return `${d} hari lalu`;
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatFullTime = (dateString: string): string =>
  new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
