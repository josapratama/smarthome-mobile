import AsyncStorage from '@react-native-async-storage/async-storage';

// In-memory cache for synchronous access in interceptors
const memoryCache: Record<string, string> = {};

// Simple wrapper for AsyncStorage to match MMKV-like API
export const storage = {
  set: async (key: string, value: string | number | boolean) => {
    try {
      const stringValue = String(value);
      await AsyncStorage.setItem(key, stringValue);
      // Update memory cache for sync access
      memoryCache[key] = stringValue;
    } catch (error) {
      console.error(`Error setting ${key}:`, error);
    }
  },

  getString: (key: string): string | undefined => {
    // Return from memory cache for synchronous access
    return memoryCache[key];
  },

  getNumber: (key: string): number | undefined => {
    const value = memoryCache[key];
    return value ? Number(value) : undefined;
  },

  getBoolean: (key: string): boolean | undefined => {
    const value = memoryCache[key];
    return value === 'true';
  },

  delete: async (key: string) => {
    try {
      await AsyncStorage.removeItem(key);
      // Remove from memory cache
      delete memoryCache[key];
    } catch (error) {
      console.error(`Error deleting ${key}:`, error);
    }
  },

  // Async versions for proper usage
  getStringAsync: async (key: string): Promise<string | null> => {
    try {
      const value = await AsyncStorage.getItem(key);
      // Update memory cache
      if (value !== null) {
        memoryCache[key] = value;
      }
      return value;
    } catch (error) {
      console.error(`Error getting ${key}:`, error);
      return null;
    }
  },

  getNumberAsync: async (key: string): Promise<number | null> => {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value !== null) {
        memoryCache[key] = value;
      }
      return value ? Number(value) : null;
    } catch (error) {
      console.error(`Error getting ${key}:`, error);
      return null;
    }
  },

  getBooleanAsync: async (key: string): Promise<boolean | null> => {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value !== null) {
        memoryCache[key] = value;
      }
      return value === 'true';
    } catch (error) {
      console.error(`Error getting ${key}:`, error);
      return null;
    }
  },

  // Initialize memory cache from AsyncStorage
  init: async () => {
    try {
      const keys = Object.values(storageKeys);
      const values = await (AsyncStorage as any).multiGet(keys);
      values.forEach(([key, value]: [string, string | null]) => {
        if (value !== null) {
          memoryCache[key] = value;
        }
      });
    } catch (error) {
      console.error('Error initializing storage cache:', error);
    }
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
