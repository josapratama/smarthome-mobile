export const CATEGORY_CONFIG: Record<
  string,
  {label: string; icon: string; color: string}
> = {
  // Standard categories
  GENERAL: {label: 'Umum', icon: 'information-outline', color: '#3b82f6'},
  ACCOUNT: {label: 'Akun', icon: 'account-circle-outline', color: '#8b5cf6'},
  DEVICES: {label: 'Perangkat', icon: 'devices', color: '#10b981'},
  BILLING: {label: 'Tagihan', icon: 'credit-card-outline', color: '#f59e0b'},
  TECHNICAL: {label: 'Teknis', icon: 'wrench-outline', color: '#06b6d4'},
  PRIVACY: {label: 'Privasi', icon: 'shield-outline', color: '#ef4444'},
  OTHER: {
    label: 'Lainnya',
    icon: 'dots-horizontal-circle-outline',
    color: '#64748b',
  },
  // Seed data categories
  AI_MODELS: {label: 'Model AI', icon: 'robot-outline', color: '#8b5cf6'},
  ENERGY: {label: 'Energi', icon: 'lightning-bolt-outline', color: '#f59e0b'},
  ALARMS: {label: 'Alarm', icon: 'alert-circle-outline', color: '#ef4444'},
  AUTOMATION: {label: 'Otomasi', icon: 'cog-outline', color: '#10b981'},
  TROUBLESHOOTING: {label: 'Masalah', icon: 'tools', color: '#06b6d4'},
};

export const FALLBACK_CATEGORY = {
  label: 'Lainnya',
  icon: 'help-circle-outline',
  color: '#64748b',
};

export const getCategoryConfig = (category: string) =>
  CATEGORY_CONFIG[category] ?? FALLBACK_CATEGORY;
