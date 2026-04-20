import { useRef } from 'react';
import { Alert, Share } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  preferencesApi,
  Preferences,
  PreferencesUpdate,
} from '@/services/preferences';
import { notificationsApi } from '@/services/notifications';
import {
  privacyApi,
  PrivacySettings,
  PrivacySettingsUpdate,
} from '@/services/privacy';
import {
  registerFCMToken,
  unregisterFCMToken,
  setSoundEnabled,
  setPushEnabled,
} from '@/services/pushNotification';
import { useThemeStore } from '@/store/themeStore';
import { useLanguageStore } from '@/store/languageStore';
import { useAuthStore } from '@/store/authStore';

const DEBOUNCE_MS = 800;

export const useSettings = () => {
  const queryClient = useQueryClient();
  const { isDark, theme, setTheme } = useThemeStore();
  const { language, setLanguage } = useLanguageStore();
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const user = useAuthStore(state => state.user);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingUpdate = useRef<PreferencesUpdate>({});

  const { data: prefs, isLoading } = useQuery({
    queryKey: ['preferences'],
    queryFn: preferencesApi.get,
    enabled: isAuthenticated,
    retry: false,
    staleTime: 1000 * 60 * 10,
  });

  // Fetch current notification endpoints
  const { data: endpoints = [] } = useQuery({
    queryKey: ['notification-endpoints'],
    queryFn: notificationsApi.listEndpoints,
    enabled: isAuthenticated,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const mutation = useMutation({
    mutationFn: (data: PreferencesUpdate) => preferencesApi.update(data),
    onMutate: async (data: PreferencesUpdate) => {
      await queryClient.cancelQueries({ queryKey: ['preferences'] });
      const prev = queryClient.getQueryData<Preferences>(['preferences']);
      queryClient.setQueryData<Preferences>(['preferences'], old =>
        old
          ? {
              ...old,
              ...data,
              notifications: { ...old.notifications, ...data.notifications },
            }
          : old,
      );
      return { prev };
    },
    onError: (_err, _data, ctx: any) => {
      if (ctx?.prev) queryClient.setQueryData(['preferences'], ctx.prev);
    },
  });

  const resetMutation = useMutation({
    mutationFn: preferencesApi.reset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['preferences'] });
      setTheme('system');
    },
  });

  const updatePref = (data: PreferencesUpdate) => {
    pendingUpdate.current = {
      ...pendingUpdate.current,
      ...data,
      notifications: {
        ...pendingUpdate.current.notifications,
        ...data.notifications,
      },
    };

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      mutation.mutate(pendingUpdate.current);
      pendingUpdate.current = {};
    }, DEBOUNCE_MS);
  };

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    updatePref({ theme: newTheme });
  };

  const handleLanguageChange = async (code: string) => {
    await setLanguage(code as any);
    updatePref({ language: code });
  };

  const handleNotificationChange = async (
    key: 'email' | 'push' | 'sound',
    value: boolean,
  ) => {
    // 1. Simpan preferensi ke backend
    updatePref({ notifications: { [key]: value } });

    try {
      if (key === 'push') {
        // Simpan preferensi push ke local storage (untuk cek di handleInAppNotification)
        setPushEnabled(value);
        if (value) {
          await registerFCMToken();
        } else {
          await unregisterFCMToken();
        }
        queryClient.invalidateQueries({ queryKey: ['notification-endpoints'] });
      }

      if (key === 'email' && user?.email) {
        const emailEndpoints = endpoints.filter(e => e.channel === 'EMAIL');
        if (!value) {
          // Matikan email → hapus semua email endpoint
          await Promise.all(
            emailEndpoints.map(e => notificationsApi.deleteEndpoint(e.id)),
          );
        } else if (emailEndpoints.length === 0) {
          // Nyalakan email → register email user
          await notificationsApi.registerEmail(user.email);
        }
        queryClient.invalidateQueries({ queryKey: ['notification-endpoints'] });
      }

      if (key === 'sound') {
        // Simpan preferensi suara ke local storage
        setSoundEnabled(value);
      }
    } catch {
      // Gagal sinkronisasi endpoint — preferensi tetap tersimpan
    }
  };

  const handleTimezoneChange = (timezone: string) => {
    updatePref({ timezone });
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Pengaturan',
      'Semua pengaturan akan dikembalikan ke default. Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => resetMutation.mutate(),
        },
      ],
    );
  };

  const hasFCMEndpoint = endpoints.some(e => e.channel === 'FCM');
  const hasEmailEndpoint = endpoints.some(e => e.channel === 'EMAIL');

  // ── Privacy ────────────────────────────────────────────────────────────────

  const { data: privacy } = useQuery({
    queryKey: ['privacy-settings'],
    queryFn: privacyApi.getSettings,
    enabled: isAuthenticated,
    retry: false,
    staleTime: 1000 * 60 * 10,
  });

  const privacyMutation = useMutation({
    mutationFn: (data: PrivacySettingsUpdate) =>
      privacyApi.updateSettings(data),
    onMutate: async (data: PrivacySettingsUpdate) => {
      await queryClient.cancelQueries({ queryKey: ['privacy-settings'] });
      const prev = queryClient.getQueryData<PrivacySettings>([
        'privacy-settings',
      ]);
      queryClient.setQueryData<PrivacySettings>(['privacy-settings'], old =>
        old ? { ...old, ...data } : old,
      );
      return { prev };
    },
    onError: (_err: any, _data: any, ctx: any) => {
      if (ctx?.prev) queryClient.setQueryData(['privacy-settings'], ctx.prev);
    },
  });

  const handlePrivacyToggle = (
    key: keyof PrivacySettingsUpdate,
    value: boolean,
  ) => {
    privacyMutation.mutate({ [key]: value });
  };

  const handlePrivacyVisibility = (v: 'PUBLIC' | 'FRIENDS' | 'PRIVATE') => {
    privacyMutation.mutate({ profileVisibility: v });
  };

  const handleDownloadData = () => {
    Alert.alert(
      'Unduh Data',
      'Ekspor semua data akun Anda dalam format JSON?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Unduh',
          onPress: async () => {
            try {
              const data = await privacyApi.downloadData();
              const json = JSON.stringify(data, null, 2);
              await Share.share({
                title: 'Data Akun SmartHome',
                message: json,
              });
            } catch {
              Alert.alert('Error', 'Gagal mengunduh data');
            }
          },
        },
      ],
    );
  };

  const handleDeleteData = () => {
    Alert.alert(
      'Hapus Semua Data',
      'Tindakan ini akan menghapus SEMUA data akun Anda secara permanen dan tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Permanen',
          style: 'destructive',
          onPress: async () => {
            try {
              await privacyApi.deleteData();
              // Logout otomatis setelah data dihapus — akun sudah dianonymize
              await useAuthStore.getState().logout();
            } catch {
              Alert.alert('Error', 'Gagal menghapus data');
            }
          },
        },
      ],
    );
  };

  return {
    prefs,
    isLoading,
    isSaving: mutation.isPending,
    isResetting: resetMutation.isPending,
    isDark,
    theme,
    language,
    endpoints,
    hasFCMEndpoint,
    hasEmailEndpoint,
    handleThemeChange,
    handleLanguageChange,
    handleNotificationChange,
    handleTimezoneChange,
    handleReset,
    // Privacy
    privacy,
    handlePrivacyToggle,
    handlePrivacyVisibility,
    handleDownloadData,
    handleDeleteData,
  };
};
