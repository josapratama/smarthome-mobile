import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Alert,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppColors } from '@/theme';
import { alarmsApi, type Alarm, type AlarmSeverity } from '@/services/alarms';
import { formatLastSeen } from '@/screens/Devices/devices.utils';

const SEVERITY_CONFIG: Record<
  AlarmSeverity,
  { color: string; icon: string; label: string }
> = {
  CRITICAL: { color: '#ef4444', icon: 'alert-circle', label: 'Kritis' },
  HIGH: { color: '#f97316', icon: 'alert', label: 'Tinggi' },
  MEDIUM: { color: '#eab308', icon: 'alert-outline', label: 'Sedang' },
  LOW: { color: '#3b82f6', icon: 'information-outline', label: 'Rendah' },
};

function AlarmCard({
  alarm,
  colors,
  onAck,
  onResolve,
  isLoading,
}: {
  alarm: Alarm;
  colors: any;
  onAck: (id: number) => void;
  onResolve: (id: number) => void;
  isLoading: boolean;
}) {
  const cfg = SEVERITY_CONFIG[alarm.severity];
  const isOpen = alarm.status === 'OPEN';
  const isAcked = alarm.status === 'ACKED';

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          borderLeftColor: cfg.color,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconWrap, { backgroundColor: `${cfg.color}20` }]}>
          <Icon name={cfg.icon} size={20} color={cfg.color} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={[styles.alarmType, { color: colors.text }]}>
            {alarm.type
              .replace(/_/g, ' ')
              .replace(/\b\w/g, c => c.toUpperCase())}
          </Text>
          <Text
            style={[styles.alarmMsg, { color: colors.textSecondary }]}
            numberOfLines={2}
          >
            {alarm.message}
          </Text>
          <Text style={[styles.alarmTime, { color: colors.textMuted }]}>
            {formatLastSeen(alarm.triggeredAt)}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                alarm.status === 'RESOLVED'
                  ? '#10b98120'
                  : alarm.status === 'ACKED'
                  ? '#3b82f620'
                  : `${cfg.color}20`,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color:
                  alarm.status === 'RESOLVED'
                    ? '#10b981'
                    : alarm.status === 'ACKED'
                    ? '#3b82f6'
                    : cfg.color,
              },
            ]}
          >
            {alarm.status === 'RESOLVED'
              ? 'Selesai'
              : alarm.status === 'ACKED'
              ? 'Diakui'
              : 'Terbuka'}
          </Text>
        </View>
      </View>

      {(isOpen || isAcked) && (
        <View style={[styles.actions, { borderTopColor: colors.cardBorder }]}>
          {isOpen && (
            <TouchableOpacity
              style={[styles.actionBtn, { borderColor: '#3b82f6' }]}
              onPress={() => onAck(alarm.id)}
              disabled={isLoading}
            >
              <Text style={[styles.actionText, { color: '#3b82f6' }]}>
                Akui
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.actionBtn, { borderColor: '#10b981' }]}
            onPress={() => onResolve(alarm.id)}
            disabled={isLoading}
          >
            <Text style={[styles.actionText, { color: '#10b981' }]}>
              Selesaikan
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export const AlarmsScreen = () => {
  const colors = useAppColors();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'OPEN' | 'ACKED' | 'ALL'>('OPEN');

  const alarmsQuery = useQuery({
    queryKey: ['alarms', filter],
    queryFn: () =>
      alarmsApi.list({
        status: filter === 'ALL' ? undefined : filter,
        limit: 50,
      }),
    refetchInterval: 15_000,
  });

  const ackMutation = useMutation({
    mutationFn: alarmsApi.acknowledge,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alarms'] }),
    onError: () => Alert.alert('Error', 'Gagal mengakui alarm'),
  });

  const resolveMutation = useMutation({
    mutationFn: alarmsApi.resolve,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alarms'] }),
    onError: () => Alert.alert('Error', 'Gagal menyelesaikan alarm'),
  });

  const alarms = alarmsQuery.data ?? [];
  const isLoading = ackMutation.isPending || resolveMutation.isPending;

  const FILTERS: { key: 'OPEN' | 'ACKED' | 'ALL'; label: string }[] = [
    { key: 'OPEN', label: 'Terbuka' },
    { key: 'ACKED', label: 'Diakui' },
    { key: 'ALL', label: 'Semua' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Filter tabs */}
      <View
        style={[
          styles.filterBar,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.cardBorder,
          },
        ]}
      >
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[
              styles.filterBtn,
              filter === f.key && {
                borderBottomColor: colors.primary,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => setFilter(f.key)}
          >
            <Text
              style={[
                styles.filterText,
                { color: filter === f.key ? colors.primary : colors.textMuted },
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {alarmsQuery.isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={alarms}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={alarmsQuery.isRefetching}
              onRefresh={alarmsQuery.refetch}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => (
            <AlarmCard
              alarm={item}
              colors={colors}
              onAck={id => ackMutation.mutate(id)}
              onResolve={id => resolveMutation.mutate(id)}
              isLoading={isLoading}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon
                name="bell-check-outline"
                size={56}
                color={colors.textMuted}
              />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Tidak ada alarm
              </Text>
              <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
                {filter === 'OPEN'
                  ? 'Semua alarm sudah ditangani'
                  : 'Tidak ada alarm di kategori ini'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  filterBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  filterText: { fontSize: 14, fontWeight: '600' },
  list: { padding: 16, gap: 12 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderLeftWidth: 4,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  alarmType: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  alarmMsg: { fontSize: 13, lineHeight: 18, marginBottom: 4 },
  alarmTime: { fontSize: 11 },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusText: { fontSize: 11, fontWeight: '700' },
  actions: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  actionText: { fontSize: 13, fontWeight: '700' },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 8,
  },
  emptyText: { fontSize: 16, fontWeight: '600' },
  emptyHint: { fontSize: 13 },
});
