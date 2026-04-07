import React, {useEffect, useRef} from 'react';
import {TouchableOpacity, View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useAppColors} from '@/theme';
import {useNavigation} from '@react-navigation/native';
import {useQuery, useQueryClient} from '@tanstack/react-query';
import {useAuthStore} from '@/store/authStore';
import {notificationsApi} from '@/services/notifications';
import {homesApi} from '@/services/homes';
import {
  handleInAppNotification,
  showLocalNotification,
} from '@/services/pushNotification';
import {storage, storageKeys} from '@/services/storage';
import {API_BASE_URL, API_PREFIX} from '@env';

const BASE_URL = `${API_BASE_URL}${API_PREFIX}`;

export const NotificationButton = () => {
  const colors = useAppColors();
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<any>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Polling fallback — dipakai jika SSE tidak tersambung
  const {data: unreadCount = 0} = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: notificationsApi.getUnreadCount,
    enabled: isAuthenticated,
    refetchInterval: 60000,
    retry: false,
  });

  // Pending invites — ikut dihitung di badge
  const {data: pendingInvites = []} = useQuery({
    queryKey: ['pending-invites'],
    queryFn: homesApi.getPendingInvites,
    enabled: isAuthenticated,
    refetchInterval: 60000,
    retry: false,
  });

  const totalBadge = unreadCount + pendingInvites.length;

  // SSE connection untuk real-time update
  useEffect(() => {
    if (!isAuthenticated) return;

    let active = true;

    const connect = () => {
      if (!active) return;

      const token = storage.getString(storageKeys.ACCESS_TOKEN);
      if (!token) return;

      // React Native tidak punya EventSource bawaan, pakai fetch dengan stream
      const controller = new AbortController();
      eventSourceRef.current = controller;

      fetch(`${BASE_URL}/notifications/stream`, {
        headers: {Authorization: `Bearer ${token}`},
        signal: controller.signal,
      })
        .then(async (res: any) => {
          if (!res.ok || !res.body) return;

          const reader = res.body.getReader();
          // Polyfill TextDecoder if not available
          const decoder = typeof (globalThis as any).TextDecoder !== 'undefined' 
            ? new (globalThis as any).TextDecoder() 
            : { decode: (v: any) => String.fromCharCode.apply(null, Array.from(v)) };
          let buffer = '';

          while (active) {
            const {done, value} = await reader.read();
            if (done) break;

            buffer += (decoder as any).decode(value, {stream: true});
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const line of lines) {
              if (line.startsWith('data:')) {
                const data = line.slice(5).trim();
                if (!data || data === 'ping') continue;
                try {
                  const parsed = JSON.parse(data);
                  // Update unread count di cache
                  if (parsed.type === 'unread_count') {
                    // Server kirim unread notif count — badge = notif + pending invites
                    queryClient.setQueryData(
                      ['notifications-unread-count'],
                      parsed.count,
                    );
                    // totalBadge dihitung di render: unreadCount + pendingInvites.length
                  } else if (parsed.type === 'alarm') {
                    // Alarm baru — vibrate + increment badge langsung
                    handleInAppNotification({
                      type: 'alarm',
                      title: parsed.message,
                    });
                    showLocalNotification({
                      id: `alarm_${parsed.alarmId ?? Date.now()}`,
                      title: 'Alarm',
                      body: String(parsed.message ?? ''),
                      type: 'alarm',
                    }).catch(() => {});
                    // Increment count optimistically (backend akan kirim unread_count update)
                    queryClient.setQueryData(
                      ['notifications-unread-count'],
                      (old: number = 0) => old + 1,
                    );
                    queryClient.invalidateQueries({
                      queryKey: ['my-notifications'],
                    });
                    queryClient.invalidateQueries({queryKey: ['alarms']});
                  } else if (parsed.type === 'home_invite') {
                    // Undangan home baru — update badge via pending-invites
                    handleInAppNotification({type: 'notification'});
                    showLocalNotification({
                      id: `home_invite_${parsed.homeId ?? Date.now()}`,
                      title: `Undangan Home`,
                      body: `${parsed.inviterName ?? 'Seseorang'} mengundang Anda ke "${parsed.homeName ?? 'Home'}"`,
                      type: 'notification',
                    }).catch(() => {});
                    queryClient.invalidateQueries({
                      queryKey: ['pending-invites'],
                    });
                  } else if (parsed.type === 'pending_invites_changed') {
                    queryClient.invalidateQueries({
                      queryKey: ['pending-invites'],
                    });
                  }
                } catch {}
              }
            }
          }
        })
        .catch(() => {
          // SSE putus — retry setelah 10 detik
          if (active) {
            retryTimerRef.current = setTimeout(connect, 10000);
          }
        });
    };

    connect();

    return () => {
      active = false;
      eventSourceRef.current?.abort();
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    };
  }, [isAuthenticated, queryClient]);

  return (
    <TouchableOpacity
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginRight: 4,
      }}
      onPress={() => navigation.navigate('Notifications')}
      hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}>
      {/* Icon + badge dalam View terpisah agar badge posisinya relatif ke icon */}
      <View style={{width: 24, height: 24}}>
        <Icon name="bell" size={24} color={colors.text} />
        {totalBadge > 0 && (
          <View
            style={{
              position: 'absolute',
              top: -5,
              right: -7,
              backgroundColor: '#ef4444',
              borderRadius: 9,
              minWidth: 16,
              height: 16,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 3,
              borderWidth: 1.5,
              borderColor: colors.card,
            }}>
            <Text
              style={{
                color: '#fff',
                fontSize: 9,
                fontWeight: '800',
                lineHeight: 11,
              }}>
              {totalBadge > 9 ? '9+' : totalBadge}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};
