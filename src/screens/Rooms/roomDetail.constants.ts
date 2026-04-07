import type {AccessLevel, PrivacyLevel} from '@/services/roomAccess';

export const ACCESS_LABELS: Record<AccessLevel, string> = {
  OWNER: 'Pemilik',
  CONTROL: 'Kontrol',
  VIEW: 'Lihat',
  NONE: 'Tidak Ada',
};

export const ACCESS_COLORS: Record<AccessLevel, string> = {
  OWNER: '#f59e0b',
  CONTROL: '#3b82f6',
  VIEW: '#10b981',
  NONE: '#94a3b8',
};

export const PRIVACY_LABELS: Record<PrivacyLevel, string> = {
  PUBLIC: 'Publik',
  PRIVATE: 'Privat',
  SHARED: 'Dibagikan',
  RESTRICTED: 'Terbatas',
};

export const PRIVACY_ICONS: Record<PrivacyLevel, string> = {
  PUBLIC: 'earth',
  PRIVATE: 'lock',
  SHARED: 'account-multiple',
  RESTRICTED: 'shield-lock',
};

export const PRIVACY_DESC: Record<PrivacyLevel, string> = {
  PUBLIC: 'Semua anggota rumah bisa melihat dan mengontrol',
  SHARED: 'Anggota yang diberi akses bisa mengontrol',
  RESTRICTED: 'Hanya anggota tertentu yang bisa melihat',
  PRIVATE: 'Hanya pemilik ruangan yang bisa akses',
};

export const PRIVACY_LEVELS: PrivacyLevel[] = [
  'PUBLIC',
  'SHARED',
  'RESTRICTED',
  'PRIVATE',
];

export const GRANT_ACCESS_LEVELS: AccessLevel[] = ['CONTROL', 'VIEW'];
