import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
} from 'react-native';

// 4 dots per row, account for card padding (8+8) and gaps between 4 items (3 gaps × 5)
const CARD_H_PADDING = 8 * 2;
const GAP = 5;
const COLS = 4;
const SCREEN_W = Dimensions.get('window').width;
// HomeCard has 16px horizontal padding on each side
const HOME_CARD_PADDING = 16 * 2;
const DOT_WIDTH =
  (SCREEN_W - HOME_CARD_PADDING - CARD_H_PADDING - GAP * (COLS - 1)) / COLS;
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AppColors } from '@/theme';
import { DeviceSummary } from '@/services/dashboard';
import { devicesApi, Channel } from '@/services/devices';

type Props = {
  device: DeviceSummary;
  colors: AppColors;
  onPress: () => void;
};

const RELAY_TYPES = new Set(['RELAY', 'DIMMER', 'RGB_LED']);

export const RelayDotGrid = ({ device, colors, onPress }: Props) => {
  const isOffline = !device.status;
  const queryClient = useQueryClient();

  const channelsQuery = useQuery({
    queryKey: ['channels', device.id],
    queryFn: () => devicesApi.getChannels(device.id),
    enabled: !isOffline,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ channelId, state }: { channelId: number; state: boolean }) =>
      devicesApi.setChannelState(channelId, { state }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels', device.id] });
    },
  });

  const relayChannels: Channel[] = (channelsQuery.data ?? []).filter(
    c => c.isEnabled && RELAY_TYPES.has(c.type),
  );

  const onCount = relayChannels.filter(c => c.state).length;
  const offCount = relayChannels.length - onCount;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.card,
        {
          backgroundColor: isOffline
            ? `${colors.cardBorder}30`
            : colors.background,
          borderColor: isOffline ? colors.cardBorder : colors.cardBorder,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View
          style={[
            styles.headerDot,
            { backgroundColor: isOffline ? colors.textMuted : '#10b981' },
          ]}
        />
        <Text
          style={[
            styles.name,
            { color: isOffline ? colors.textMuted : colors.text },
          ]}
          numberOfLines={1}
        >
          {device.deviceName}
        </Text>

        {/* ON/OFF summary */}
        {!isOffline && relayChannels.length > 0 && (
          <View style={styles.summary}>
            {onCount > 0 && (
              <View style={[styles.summaryPill, styles.summaryOn]}>
                <Text style={styles.summaryText}>{onCount} ON</Text>
              </View>
            )}
            {offCount > 0 && (
              <View
                style={[
                  styles.summaryPill,
                  { backgroundColor: `${colors.textMuted}20` },
                ]}
              >
                <Text style={[styles.summaryText, { color: colors.textMuted }]}>
                  {offCount} OFF
                </Text>
              </View>
            )}
          </View>
        )}

        <Icon name="chevron-right" size={14} color={colors.textMuted} />
      </View>

      {/* Relay dots */}
      {isOffline ? (
        <Text style={[styles.offlineText, { color: colors.textMuted }]}>
          Perangkat offline
        </Text>
      ) : channelsQuery.isLoading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>
            Memuat relay...
          </Text>
        </View>
      ) : relayChannels.length === 0 ? (
        <Text style={[styles.offlineText, { color: colors.textMuted }]}>
          Belum ada relay terdaftar
        </Text>
      ) : (
        <View style={styles.dotsWrap}>
          {relayChannels.map(ch => {
            const isOn = ch.state;
            const isPending = toggleMutation.isPending;
            return (
              <TouchableOpacity
                key={ch.id}
                onPress={e => {
                  e.stopPropagation();
                  if (!isPending) {
                    toggleMutation.mutate({ channelId: ch.id, state: !isOn });
                  }
                }}
                activeOpacity={0.7}
                style={[
                  styles.dot,
                  {
                    backgroundColor: isOn
                      ? `${colors.primary}20`
                      : `${colors.cardBorder}60`,
                    borderColor: isOn ? colors.primary : colors.cardBorder,
                  },
                ]}
              >
                <View
                  style={[
                    styles.dotIndicator,
                    {
                      backgroundColor: isOn ? colors.primary : colors.textMuted,
                    },
                  ]}
                />
                <Text
                  style={[styles.dotLabel, { color: colors.textMuted }]}
                  numberOfLines={1}
                >
                  {ch.name.length > 6 ? `R${ch.channelNum}` : ch.name}
                </Text>
                <Text
                  style={[
                    styles.dotState,
                    { color: isOn ? colors.primary : colors.textMuted },
                  ]}
                >
                  {isOn ? 'ON' : 'OFF'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  headerDot: { width: 7, height: 7, borderRadius: 4 },
  name: { flex: 1, fontSize: 12, fontWeight: '700' },
  summary: { flexDirection: 'row', gap: 4 },
  summaryPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  summaryOn: { backgroundColor: '#10b98120' },
  summaryText: { fontSize: 10, fontWeight: '700', color: '#10b981' },

  // Relay dots grid
  dotsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  dot: {
    width: DOT_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    gap: 2,
  },
  dotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotLabel: { fontSize: 9, fontWeight: '600', textAlign: 'center' },
  dotState: { fontSize: 9, fontWeight: '800', textAlign: 'center' },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingBottom: 8,
  },
  loadingText: { fontSize: 11 },
  offlineText: {
    fontSize: 11,
    paddingHorizontal: 10,
    paddingBottom: 8,
    fontStyle: 'italic',
  },
});
