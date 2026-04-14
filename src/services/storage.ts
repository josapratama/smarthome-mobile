import { createMMKV } from 'react-native-mmkv';

export const mmkv = createMMKV({
  id: 'my-app-storage',
  encryptionKey: 'some-encryption-key', // Optional: tambahkan jika butuh enkripsi
});

/**
 * Storage wrapper yang kompatibel dengan API lama (AsyncStorage)
 * namun menggunakan MMKV di baliknya untuk performa maksimal.
 */
export const storage = {
  set: (key: string, value: string | number | boolean) => {
    mmkv.set(key, value);
  },

  getString: (key: string): string | undefined => {
    return mmkv.getString(key);
  },

  getNumber: (key: string): number | undefined => {
    return mmkv.getNumber(key);
  },

  getBoolean: (key: string): boolean | undefined => {
    return mmkv.getBoolean(key);
  },

  delete: (key: string) => {
    mmkv.remove(key);
  },

  // Versi Async untuk kompatibilitas ke belakang (sekarang langsung sync)
  getStringAsync: async (key: string): Promise<string | null> => {
    return mmkv.getString(key) ?? null;
  },

  getNumberAsync: async (key: string): Promise<number | null> => {
    return mmkv.getNumber(key) ?? null;
  },

  getBooleanAsync: async (key: string): Promise<boolean | null> => {
    return mmkv.getBoolean(key) ?? null;
  },

  // MMKV sudah sync, jadi init tidak perlu melakukan apa-apa
  init: async () => {
    console.log('[Storage] MMKV Initialized');
    return Promise.resolve();
  },

  clearAll: () => {
    mmkv.clearAll();
  },
};

export const storageKeys = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  SESSION_ID: 'session_id',
  USER: 'user',
  PREFERENCES: 'preferences',
  THEME: 'theme',
  LANGUAGE: 'language',
} as const;
