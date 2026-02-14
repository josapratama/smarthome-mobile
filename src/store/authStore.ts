import { create } from "zustand";
import { User, AuthState } from "@/types";
import { storage, storageKeys } from "@/services/storage";
import { api } from "@/services/api";
import { roomsApi } from "@/services/rooms";

interface AuthStore extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => void;
  setUser: (user: User | null) => void;
  init: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,

  init: async () => {
    // Initialize storage cache first
    await storage.init();
    // Then load user data
    await get().loadUser();
  },

  login: async (username: string, password: string) => {
    try {
      const response = await api.login(username, password);
      const { accessToken, refreshToken, sessionId, user } = response.data;

      // Save to storage
      await storage.set(storageKeys.ACCESS_TOKEN, accessToken);
      await storage.set(storageKeys.REFRESH_TOKEN, refreshToken);
      await storage.set(storageKeys.SESSION_ID, sessionId);
      await storage.set(storageKeys.USER, JSON.stringify(user));

      // Update state
      set({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
      });
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  },

  logout: async () => {
    try {
      const sessionId = await storage.getNumberAsync(storageKeys.SESSION_ID);
      if (sessionId) {
        await api.logout(sessionId);
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear storage
      await storage.delete(storageKeys.ACCESS_TOKEN);
      await storage.delete(storageKeys.REFRESH_TOKEN);
      await storage.delete(storageKeys.SESSION_ID);
      await storage.delete(storageKeys.USER);

      // Clear rooms cache
      roomsApi.clearCache();

      // Clear state
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      });
    }
  },

  loadUser: async () => {
    const userStr = await storage.getStringAsync(storageKeys.USER);
    const accessToken = await storage.getStringAsync(storageKeys.ACCESS_TOKEN);
    const refreshToken = await storage.getStringAsync(
      storageKeys.REFRESH_TOKEN,
    );

    if (userStr && accessToken) {
      const user = JSON.parse(userStr);
      set({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
      });
    }
  },

  setUser: async (user: User | null) => {
    set({ user });
    if (user) {
      await storage.set(storageKeys.USER, JSON.stringify(user));
    }
  },
}));
