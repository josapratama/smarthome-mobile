import AsyncStorage from "@react-native-async-storage/async-storage";

// Simple wrapper for AsyncStorage to match MMKV-like API
export const storage = {
  set: async (key: string, value: string | number | boolean) => {
    try {
      await AsyncStorage.setItem(key, String(value));
    } catch (error) {
      console.error(`Error setting ${key}:`, error);
    }
  },

  getString: (key: string): string | undefined => {
    // Note: This is synchronous wrapper, actual read happens async
    // For initial load, we'll use async methods in stores
    return undefined;
  },

  getNumber: (key: string): number | undefined => {
    return undefined;
  },

  getBoolean: (key: string): boolean | undefined => {
    return undefined;
  },

  delete: async (key: string) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error deleting ${key}:`, error);
    }
  },

  // Async versions for proper usage
  getStringAsync: async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`Error getting ${key}:`, error);
      return null;
    }
  },

  getNumberAsync: async (key: string): Promise<number | null> => {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? Number(value) : null;
    } catch (error) {
      console.error(`Error getting ${key}:`, error);
      return null;
    }
  },

  getBooleanAsync: async (key: string): Promise<boolean | null> => {
    try {
      const value = await AsyncStorage.getItem(key);
      return value === "true";
    } catch (error) {
      console.error(`Error getting ${key}:`, error);
      return null;
    }
  },
};

export const storageKeys = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
  SESSION_ID: "session_id",
  USER: "user",
  PREFERENCES: "preferences",
  THEME: "theme",
  LANGUAGE: "language",
} as const;
