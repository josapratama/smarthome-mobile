import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { AppColors } from '@/theme';
import type { Device } from '@/services/devices';
import { devicesApi } from '@/services/devices';
import { ChannelControl } from '@/screens/Devices/components/ChannelControl';
import { useFavoriteChannels } from '@/hooks/useFavoriteChannels';
import {
  DEVICE_TYPE_CONFIG,
  formatLastSeen,
} from '@/screens/Devices/devices.utils';

type Props = {
  device: Device;
  colors: AppColors;
  onDevicePress: (deviceId: number) => void;
};

export const ExpandableDeviceCard = ({
  device,
  colors,
  onDevicePress,
}: Props) => {
  const [expanded, setExpanded] = useState(false);
  const queryClient = useQueryClient();
  const { isFavorite, toggleFavorite } = useFavoriteChannels(device.id);

  const cfg = DEVICE_TYPE_CONFIG[device.deviceType] ?? DEVICE_TYPE_CONFIG.OTHER;
  const isEnergyMonitor = device.deviceType === 'ENERGY_MONITOR';

  // Fetch channels only when expanded and not energy monitor
  const channelsQuery = useQuery({
    queryKey: ['channels', device.id],
    queryFn: () => devicesApi.getChannels(device.id),
    enabled: expanded && !isEnergyMonitor,
    staleTime: 10_000,
  });

  const controlMutation = useMutation({
    mutationFn: ({ channelId, state }: { channelId: number; state: boolean }) =>
      devicesApi.setChannelState(channelId, { state }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels', device.id] });
    },
  });

  const channels = channelsQuery.data ?? [];

  const sortByFavorite = (a: (typeof channels)[0], b: (typeof channels)[0]) => {
    const aFav = isFavorite(a.id) ? 0 : 1;
    const bFav = isFavorite(b.id) ? 0 : 1;
    if (aFav !== bFav) return aFav - bFav;
    return a.channelNum - b.channelNum;
  };

  const controllableChannels = channels
    .filter(c => c.isEnabled)
    .filter(c => ['RELAY', 'DIMMER', 'RGB_LED'].includes(c.type))
    .sort(sortByFavorite);
  const sensorChannels = channels
    .filter(c => c.isEnabled)
    .filter(c => ['SENSOR', 'ANALOG_IN', 'DIGITAL_IN'].includes(c.type))
    .sort(sortByFavorite);
  const hasChannels = channels.filter(c => c.isEnabled).length > 0;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.cardBorder },
      ]}
    >
      {/* Header row */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(v => !v)}
        activeOpacity={0.7}
      >
        {/* Device icon */}
        <View style={[styles.iconWrap, { backgroundColor: `${cfg.color}15` }]}>
          <Icon name={cfg.icon} size={22} color={cfg.color} />
        </View>

        {/* Device info */}
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {device.deviceName}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {cfg.label} · {formatLastSeen(device.lastSeenAt)}
          </Text>
        </View>

        {/* Status dot + expand icon */}
        <View style={styles.right}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: device.status ? '#10b981' : colors.textMuted },
            ]}
          />
          {!isEnergyMonitor && (
            <Icon
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textMuted}
              style={{ marginLeft: 6 }}
            />
          )}
          {/* Tap to go to detail */}
          <TouchableOpacity
            onPress={() => onDevicePress(device.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginLeft: 8 }}
          >
            <Icon name="open-in-new" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* Expanded content */}
      {expanded && !isEnergyMonitor && (
        <View
          style={[styles.channelList, { borderTopColor: colors.cardBorder }]}
        >
          {channelsQuery.isLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.textMuted }]}>
                Memuat channel...
              </Text>
            </View>
          ) : !hasChannels ? (
            <Text style={[styles.emptyChannels, { color: colors.textMuted }]}>
              Belum ada channel terdaftar
            </Text>
          ) : (
            <>
              {/* Controllable channels */}
              {controllableChannels.length > 0 && (
                <>
                  <Text
                    style={[styles.sectionLabel, { color: colors.textMuted }]}
                  >
                    KONTROL
                  </Text>
                  {controllableChannels.map(ch => (
                    <ChannelControl
                      key={ch.id}
                      channel={ch}
                      colors={colors}
                      onToggle={(channel, state) =>
                        controlMutation.mutate({
                          channelId: channel.id,
                          state,
                        })
                      }
                      isLoading={controlMutation.isPending}
                      isFavorite={isFavorite(ch.id)}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </>
              )}

              {/* Sensor channels */}
              {sensorChannels.length > 0 && (
                <>
                  <Text
                    style={[
                      styles.sectionLabel,
                      { color: colors.textMuted, marginTop: 8 },
                    ]}
                  >
                    SENSOR
                  </Text>
                  {sensorChannels.map(ch => (
                    <ChannelControl
                      key={ch.id}
                      channel={ch}
                      colors={colors}
                      onToggle={() => {}}
                      isFavorite={isFavorite(ch.id)}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700' },
  meta: { fontSize: 12, marginTop: 2 },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  channelList: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingBottom: 4,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 12,
    marginBottom: 4,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  loadingText: { fontSize: 13 },
  emptyChannels: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 16,
  },
});
