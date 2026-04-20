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
  onAck: (id: number, homeId: number) => void;
  onResolve: (id: number, homeId: number) => void;
  isLoading: boolean;
}) {
  const cfg = SEVERITY_CONFIG[alarm.severity];
  const isOpen = alarm.status === 'OPEN';
  const isAcked = alarm.status === 'ACKED';

  const statusColor =
    alarm.status === 'RESOLVED'
      ? '#10b981'
      : alarm.status === 'ACKED'
      ? '#3b82f6'
      : cfg.color;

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
          style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}
        >
          <Text style={[styles.statusText, { color: statusColor }]}>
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
              style={[styles.actionBtn, styles.actionBtnAck]}
              onPress={() => onAck(alarm.id, alarm.homeId)}
              disabled={isLoading}
            >
              <Text style={styles.actionTextAck}>Akui</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnResolve]}
            onPress={() => onResolve(alarm.id, alarm.homeId)}
            disabled={isLoading}
          >
            <Text style={styles.actionTextResolve}>Selesaikan</Text>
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
    mutationFn: ({ id, homeId }: { id: number; homeId: number }) =>
      alarmsApi.acknowledge(id, homeId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alarms'] }),
    onError: () => Alert.alert('Error', 'Gagal mengakui alarm'),
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, homeId }: { id: number; homeId: number }) =>
      alarmsApi.resolve(id, homeId),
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
              filter === f.key && styles.filterBtnActive,
              filter === f.key && { borderBottomColor: colors.primary },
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
      ) : alarmsQuery.isError ? (
        <View style={styles.center}>
          <Icon name="alert-circle-outline" size={56} color="#ef4444" />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Gagal memuat alarm
          </Text>
          <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
            {String(alarmsQuery.error)}
          </Text>
          <TouchableOpacity
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
            onPress={() => alarmsQuery.refetch()}
          >
            <Text style={styles.retryText}>Coba Lagi</Text>
          </TouchableOpacity>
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
              onAck={(id, homeId) => ackMutation.mutate({ id, homeId })}
              onResolve={(id, homeId) => resolveMutation.mutate({ id, homeId })}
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  filterBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  filterBtnActive: {
    borderBottomWidth: 2,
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
  actionBtnAck: { borderColor: '#3b82f6' },
  actionBtnResolve: { borderColor: '#10b981' },
  actionTextAck: { fontSize: 13, fontWeight: '700', color: '#3b82f6' },
  actionTextResolve: { fontSize: 13, fontWeight: '700', color: '#10b981' },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 8,
  },
  emptyText: { fontSize: 16, fontWeight: '600' },
  emptyHint: { fontSize: 13, textAlign: 'center', paddingHorizontal: 32 },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
