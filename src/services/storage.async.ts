import AsyncStorage from "@react-native-async-storage/async-storage";

// Simple wrapper for AsyncStorage to match MMKV API
export const storage = {
  set: (key: string, value: string | number | boolean) => {
    AsyncStorage.setItem(key, String(value));
  },
  getString: (key: string): string | undefined => {
    let result: string | undefined;
    AsyncStorage.getItem(key).then((value) => {
      result = value || undefined;
    });
    return result;
  },
  getNumber: (key: string): number | undefined => {
    let result: number | undefined;
    AsyncStorage.getItem(key).then((value) => {
      result = value ? Number(value) : undefined;
    });
    return result;
  },
  getBoolean: (key: string): boolean | undefined => {
    let result: boolean | undefined;
    AsyncStorage.getItem(key).then((value) => {
      result = value === "true";
    });
    return result;
  },
  delete: (key: string) => {
    AsyncStorage.removeItem(key);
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
