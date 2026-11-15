import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User, AuthState } from '@/types';
import { mmkv, storageKeys } from '@/services/storage';
import { api, setTokenUpdateListener } from '@/services/api';
import { roomsApi } from '@/services/rooms';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Callback untuk clear React Query cache saat logout
// Di-set dari App.tsx setelah QueryClient dibuat
let _onLogout: (() => void) | null = null;
export const setLogoutCallback = (fn: () => void) => {
  _onLogout = fn;
};

// Listener untuk update store saat api.ts melakukan refresh token otomatis
setTokenUpdateListener((accessToken, refreshToken) => {
  useAuthStore.getState().setTokens(accessToken, refreshToken);
});

interface AuthActions {
  isInitializing: boolean;
  setInitializing: (val: boolean) => void;
  // Saat Google login user baru, credentials disimpan tapi isAuthenticated belum true
  // sampai user selesai/skip setup profil
  pendingGoogleSetup: {
    user: User;
    accessToken: string;
    refreshToken: string;
    googleName: string | null;
    suggestedUsername: string;
  } | null;
  setTokens: (accessToken: string, refreshToken: string) => void;
  login: (username: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<{ isNewUser: boolean }>;
  completePendingSetup: () => void;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    set => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isInitializing: true,
      pendingGoogleSetup: null,

      setInitializing: (val: boolean) => set({ isInitializing: val }),

      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),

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
          }>('/auth/google/mobile', { idToken });
          const { accessToken, refreshToken, sessionId, user, isNewUser } =
            response.data;

          mmkv.set(storageKeys.SESSION_ID, sessionId);
          mmkv.set(storageKeys.ACCESS_TOKEN, accessToken);
          mmkv.set(storageKeys.REFRESH_TOKEN, refreshToken);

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

          return { isNewUser };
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
          }>('/login', { username, password });
          const { accessToken, refreshToken, sessionId, user } = response.data;

          // Save session_id manually as it's not in the persisted state
          mmkv.set(storageKeys.SESSION_ID, sessionId);
          mmkv.set(storageKeys.ACCESS_TOKEN, accessToken);
          mmkv.set(storageKeys.REFRESH_TOKEN, refreshToken);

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
          const sessionId = mmkv.getNumber(storageKeys.SESSION_ID);
          if (sessionId) {
            await api.post(`/logout`, { sessionId });
          }
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          // Sign out dari Google agar tidak auto-login akun yang sama
          try {
            await GoogleSignin.signOut();
          } catch {}

          // Clear session_id and tokens
          mmkv.remove(storageKeys.SESSION_ID);
          mmkv.remove(storageKeys.ACCESS_TOKEN);
          mmkv.remove(storageKeys.REFRESH_TOKEN);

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
            pendingGoogleSetup: null,
          });
        }
      },

      setUser: (user: User | null) => {
        set({ user });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => ({
        getItem: name => mmkv.getString(name) ?? null,
        setItem: (name, value) => mmkv.set(name, value),
        removeItem: name => mmkv.remove(name),
      })),
      // Hanya simpan field-field ini di storage
      partialize: state => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
