/**
 * Push Notification Service
 *
 * Menggunakan @react-native-firebase/messaging untuk:
 * - Mendapatkan FCM token
 * - Handle foreground messages
 * - Handle background/quit messages (via setBackgroundMessageHandler)
 * - Token refresh
 */

import { PermissionsAndroid, Platform, Vibration } from 'react-native';
import notifee, { AndroidImportance } from '@notifee/react-native';
import {
  AuthorizationStatus,
  getMessaging,
  getToken,
  onMessage,
  onTokenRefresh,
  requestPermission,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';
import { notificationsApi } from './notifications';
import { storage } from './storage';

const FCM_TOKEN_KEY = 'fcm_token_registered';
const VIBRATION_PREF_KEY = 'pref_notification_sound'; // key lama dipertahankan agar tidak reset preferensi user
const PUSH_PREF_KEY = 'pref_notification_push';

const getMessagingInstance = () => getMessaging();
const isEndpointAlreadyExistsError = (err: unknown) =>
  err instanceof Error && /endpoint already exists/i.test(err.message);

const DEFAULT_CHANNEL_ID = 'smarthome_default_v2';
const ALARM_CHANNEL_ID = 'smarthome_alarm_v2';
const SILENT_CHANNEL_ID = 'smarthome_silent_v2';

let channelsReady: Promise<void> | null = null;
const ensureNotificationChannels = async (): Promise<void> => {
  if (Platform.OS !== 'android') {
    return;
  }
  if (!channelsReady) {
    channelsReady = (async () => {
      await notifee.createChannel({
        id: DEFAULT_CHANNEL_ID,
        name: 'Smart Home',
        importance: AndroidImportance.DEFAULT,
        sound: 'default',
      });
      await notifee.createChannel({
        id: ALARM_CHANNEL_ID,
        name: 'Alarm',
        importance: AndroidImportance.HIGH,
        sound: 'default',
        vibration: true,
        vibrationPattern: [400, 200, 400, 200],
      });
      await notifee.createChannel({
        id: SILENT_CHANNEL_ID,
        name: 'Smart Home (Silent)',
        importance: AndroidImportance.DEFAULT,
        vibration: false,
      });
    })();
  }
  await channelsReady;
};

// ─── Push preference ──────────────────────────────────────────────────────────

export function isPushEnabled(): boolean {
  const val = storage.getString(PUSH_PREF_KEY);
  return val !== 'false'; // default: true
}

export function setPushEnabled(enabled: boolean): void {
  storage.set(PUSH_PREF_KEY, enabled ? 'true' : 'false');
}

// ─── Vibration preference ─────────────────────────────────────────────────────
// Mengontrol apakah app menggetar dan menggunakan channel bersuara
// saat notifikasi masuk. Suara dari FCM push dikontrol oleh sistem OS.

export function isSoundEnabled(): boolean {
  const val = storage.getString(VIBRATION_PREF_KEY);
  return val !== 'false'; // default: true
}

export function setSoundEnabled(enabled: boolean): void {
  storage.set(VIBRATION_PREF_KEY, enabled ? 'true' : 'false');
}

// ─── Permission ───────────────────────────────────────────────────────────────

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      if (result !== PermissionsAndroid.RESULTS.GRANTED) {
        return false;
      }
      return true;
    }

    const status = await requestPermission(getMessagingInstance());
    return (
      status === AuthorizationStatus.AUTHORIZED ||
      status === AuthorizationStatus.PROVISIONAL
    );
  } catch {
    return false;
  }
}

// ─── Token management ─────────────────────────────────────────────────────────

export async function registerFCMToken(): Promise<void> {
  try {
    if (!isPushEnabled()) {
      return;
    }

    const granted = await requestNotificationPermission();
    if (!granted) {
      return;
    }

    await ensureNotificationChannels();

    const token = await getToken(getMessagingInstance());
    if (!token) {
      return;
    }

    // Cek apakah token sudah sama dengan yang tersimpan
    const savedToken = storage.getString(FCM_TOKEN_KEY);
    if (savedToken === token) {
      return;
    }

    try {
      const endpoints = await notificationsApi.listEndpoints();
      const exists = endpoints.some(
        e => e.channel === 'FCM' && e.value === token,
      );
      if (exists) {
        storage.set(FCM_TOKEN_KEY, token);
        return;
      }
    } catch {}

    try {
      await notificationsApi.registerFCMToken(token);
    } catch (err) {
      if (isEndpointAlreadyExistsError(err)) {
        storage.set(FCM_TOKEN_KEY, token);
        return;
      }
      throw err;
    }
    storage.set(FCM_TOKEN_KEY, token);
  } catch (err) {
    console.warn('[FCM] registerFCMToken failed:', err);
  }
}

export async function unregisterFCMToken(): Promise<void> {
  try {
    await notificationsApi.deleteAllFCMEndpoints();
    storage.delete(FCM_TOKEN_KEY);
  } catch (err) {
    console.warn('[FCM] unregisterFCMToken failed:', err);
  }
}

// ─── In-app vibration ────────────────────────────────────────────────────────

export function handleInAppNotification(payload: {
  type?: string;
  title?: string;
  message?: string;
}): void {
  if (!isPushEnabled()) {
    return;
  }

  const isAlarm = payload.type === 'alarm';
  if (isAlarm) {
    // Alarm selalu getar — tidak bisa dimatikan
    Vibration.vibrate([0, 400, 200, 400, 200, 400]);
  } else if (isSoundEnabled()) {
    // Notifikasi biasa — getar hanya jika preferensi aktif
    Vibration.vibrate(150);
  }
}

export async function showLocalNotification(input: {
  id?: string;
  title: string;
  body: string;
  type?: string;
}): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  if (!isPushEnabled()) {
    return;
  }
  await ensureNotificationChannels();

  const isAlarm = input.type === 'alarm';
  const channelId = isAlarm
    ? ALARM_CHANNEL_ID
    : isSoundEnabled()
    ? DEFAULT_CHANNEL_ID
    : SILENT_CHANNEL_ID;

  await notifee.displayNotification({
    ...(input.id ? { id: input.id } : {}),
    title: input.title,
    body: input.body,
    android: {
      channelId,
      pressAction: { id: 'default' },
    },
  });
}

// ─── Background handler (dipanggil di level module) ───────────────────────────

/**
 * Harus dipanggil di luar komponen React (di index.js atau App.tsx level module).
 * Handle FCM messages saat app di background/quit.
 */
export function setupBackgroundHandler(): void {
  setBackgroundMessageHandler(getMessagingInstance(), async remoteMessage => {
    try {
      if (!isPushEnabled()) {
        return;
      }
      if (remoteMessage.notification) {
        return;
      }

      await ensureNotificationChannels();
      const title = String(
        remoteMessage.data?.title ?? remoteMessage.data?.type ?? 'Smart Home',
      );
      const body = String(
        remoteMessage.data?.body ?? remoteMessage.data?.message ?? '',
      );
      if (!body) {
        return;
      }

      const isAlarm = remoteMessage.data?.type === 'alarm';
      await showLocalNotification({
        title,
        body,
        type: isAlarm ? 'alarm' : undefined,
      });
    } catch {}
  });
}

// ─── Foreground handler ───────────────────────────────────────────────────────

/**
 * Setup foreground message handler + token refresh listener.
 * Dipanggil setelah user login.
 * Returns cleanup function.
 */
export function setupForegroundHandler(): () => void {
  // Foreground message — tampilkan via vibration (SSE sudah handle badge)
  const unsubMessage = onMessage(
    getMessagingInstance(),
    async remoteMessage => {
      try {
        if (!isPushEnabled()) {
          return;
        }
        await ensureNotificationChannels();
        const title = String(remoteMessage.notification?.title ?? 'Smart Home');
        const body = String(
          remoteMessage.notification?.body ??
            remoteMessage.data?.body ??
            remoteMessage.data?.message ??
            '',
        );
        const isAlarm = remoteMessage.data?.type === 'alarm';

        await showLocalNotification({
          title,
          body,
          type: isAlarm ? 'alarm' : undefined,
        });
      } catch {}

      const type = remoteMessage.data?.type as string | undefined;
      handleInAppNotification({ type });
    },
  );

  // Token refresh — re-register ke backend
  const unsubTokenRefresh = onTokenRefresh(
    getMessagingInstance(),
    async newToken => {
      try {
        if (!isPushEnabled()) {
          return;
        }
        try {
          await notificationsApi.registerFCMToken(newToken);
        } catch (err) {
          if (!isEndpointAlreadyExistsError(err)) {
            throw err;
          }
        }
        storage.set(FCM_TOKEN_KEY, newToken);
      } catch {}
    },
  );

  return () => {
    unsubMessage();
    unsubTokenRefresh();
  };
}

// ─── Legacy: DeviceEventEmitter listener (tidak dipakai lagi) ────────────────
export function setupFCMTokenListener(): () => void {
  return () => {};
}
