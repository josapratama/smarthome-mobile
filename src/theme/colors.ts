// Warna tetap (tidak berubah antara light/dark)
export const palette = {
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  purple: '#8b5cf6',
  cyan: '#06b6d4',

  // Dark mode surfaces
  dark: {
    background: '#0f172a',
    card: '#1e293b',
    border: '#334155',
    text: '#f1f5f9',
    textSec: '#94a3b8',
    textMuted: '#64748b',
    inputBg: '#0f172a',
    dangerBg: '#7f1d1d',
    infoBg: '#164e63',
  },

  // Light mode surfaces
  light: {
    background: '#f8fafc',
    card: '#ffffff',
    border: '#e2e8f0',
    text: '#0f172a',
    textSec: '#64748b',
    textMuted: '#94a3b8',
    inputBg: '#f1f5f9',
    dangerBg: '#fee2e2',
    infoBg: '#cffafe',
  },
} as const;
