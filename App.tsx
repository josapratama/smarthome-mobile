import React, { useEffect, useRef } from 'react';
import './src/global.css';
import { AppState, StatusBar, View } from 'react-native';
import {
  QueryClient,
  QueryClientProvider,
  focusManager,
} from '@tanstack/react-query';
import { AppNavigator } from '@/navigation/AppNavigator';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { setLogoutCallback } from '@/store/authStore';
import {
  registerFCMToken,
  setupForegroundHandler,
  setupBackgroundHandler,
} from '@/services/pushNotification';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// React Native tidak punya window focus event — hubungkan AppState ke focusManager
// agar React Query refetch saat app kembali ke foreground
focusManager.setEventListener(onFocus => {
  const sub = AppState.addEventListener('change', state => {
    onFocus(state === 'active');
  });
  return () => sub.remove();
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      // 30 detik — cukup untuk tidak spam request, tapi data tidak terlalu basi
      // saat app kembali ke foreground, focusManager akan trigger refetch otomatis
      staleTime: 30 * 1000,
    },
  },
});

setLogoutCallback(() => {
  queryClient.clear();
});

// Setup background handler di level module (luar komponen)
setupBackgroundHandler();

const App = () => {
  const { isDark } = useThemeStore();
  const setInitializing = useAuthStore(state => state.setInitializing);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const navigationRef = useRef<any>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Dengan persist middleware, data sudah otomatis ter-load secara sinkron (atau hampir sinkron)
    // Kita set initializing false setelah render pertama
    setInitializing(false);
  }, [setInitializing]);

  // Setup FCM saat user login, cleanup saat logout
  useEffect(() => {
    if (!isAuthenticated) {
      cleanupRef.current?.();
      cleanupRef.current = null;
      return;
    }

    // Register token ke backend
    registerFCMToken();

    // Setup foreground handler
    cleanupRef.current = setupForegroundHandler();

    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [isAuthenticated]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <QueryClientProvider client={queryClient}>
          <StatusBar
            barStyle={isDark ? 'light-content' : 'dark-content'}
            backgroundColor={isDark ? '#111827' : '#ffffff'}
          />
          <AppNavigator navigationRef={navigationRef} />
        </QueryClientProvider>
      </View>
    </GestureHandlerRootView>
  );
};

export default App;
