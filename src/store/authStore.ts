import {create} from 'zustand';
import {User, AuthState} from '@/types';
import {storage, storageKeys} from '@/services/storage';
import {api} from '@/services/api';
import {roomsApi} from '@/services/rooms';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {useThemeStore} from '@/store/themeStore';

// Callback untuk clear React Query cache saat logout
// Di-set dari App.tsx setelah QueryClient dibuat
let _onLogout: (() => void) | null = null;
export const setLogoutCallback = (fn: () => void) => {
  _onLogout = fn;
};

interface AuthStore extends AuthState {
  isInitializing: boolean;
  // Saat Google login user baru, credentials disimpan tapi isAuthenticated belum true
  // sampai user selesai/skip setup profil
  pendingGoogleSetup: {
    user: User;
    accessToken: string;
    refreshToken: string;
    googleName: string | null;
    suggestedUsername: string;
  } | null;
  login: (username: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<{isNewUser: boolean}>;
  completePendingSetup: () => void;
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
  isInitializing: true,
  pendingGoogleSetup: null,

  init: async () => {
    set({isInitializing: true});
    await storage.init();

    // Muat tema segera setelah storage siap — cegah flash putih
    await useThemeStore.getState().loadTheme();

    await get().loadUser();
    set({isInitializing: false});
  },

  loginWithGoogle: async (idToken: string) => {
    try {
      const response = await api.post<{
        data: {
          accessToken: string;
          refreshToken: string;
          sessionId: number;
          isNewUser: boolean;
          user: User;
        };
      }>('/auth/google/mobile', {idToken});
      const {accessToken, refreshToken, sessionId, user, isNewUser} =
        response.data;

      await storage.set(storageKeys.ACCESS_TOKEN, accessToken);
      await storage.set(storageKeys.REFRESH_TOKEN, refreshToken);
      await storage.set(storageKeys.SESSION_ID, sessionId);
      await storage.set(storageKeys.USER, JSON.stringify(user));

      if (isNewUser) {
        // Tahan redirect — simpan pending setup, isAuthenticated tetap false
        const emailPrefix = user.email?.split('@')[0] ?? '';
        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: false, // belum redirect
          pendingGoogleSetup: {
            user,
            accessToken,
            refreshToken,
            googleName: (user as any).googleName ?? null,
            suggestedUsername: emailPrefix,
          },
        });
      } else {
        // User lama — langsung authenticated
        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          pendingGoogleSetup: null,
        });
      }

      return {isNewUser};
    } catch (error) {
      console.error('Google login error:', error);
      throw error;
    }
  },

  // Dipanggil setelah user selesai/skip setup profil
  completePendingSetup: () => {
    set(() => ({
      isAuthenticated: true,
      pendingGoogleSetup: null,
    }));
  },

  login: async (username: string, password: string) => {
    try {
      const response = await api.post<{
        data: {
          accessToken: string;
          refreshToken: string;
          sessionId: number;
          user: User;
        };
      }>('/login', {username, password});
      const {accessToken, refreshToken, sessionId, user} = response.data;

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
      console.error('Login error:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      const sessionId = await storage.getNumberAsync(storageKeys.SESSION_ID);
      if (sessionId) {
        await api.post(`/logout`, {sessionId});
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Sign out dari Google agar tidak auto-login akun yang sama
      try {
        await GoogleSignin.signOut();
      } catch {}

      // Clear storage
      await storage.delete(storageKeys.ACCESS_TOKEN);
      await storage.delete(storageKeys.REFRESH_TOKEN);
      await storage.delete(storageKeys.SESSION_ID);
      await storage.delete(storageKeys.USER);

      // Clear rooms cache
      roomsApi.clearCache();

      // Clear React Query cache
      _onLogout?.();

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
    set({user});
    if (user) {
      await storage.set(storageKeys.USER, JSON.stringify(user));
    }
  },
}));
