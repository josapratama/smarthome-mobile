import React from 'react';
import { AppColors } from '@/theme';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { DeviceEnergy } from '@/services/energy';

const TREND_CONFIG = {
  up: { icon: 'trending-up', color: '#ef4444' },
  down: { icon: 'trending-down', color: '#10b981' },
  stable: { icon: 'trending-neutral', color: '#f59e0b' },
};

type Props = {
  device: DeviceEnergy;
  colors: AppColors;
};

export const DeviceEnergyCard = ({ device, colors }: Props) => {
  const trend = TREND_CONFIG[device.trend];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.cardBorder },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {device.deviceName}
          </Text>
          <Icon name={trend.icon} size={16} color={trend.color} />
        </View>
        {device.currentPower !== null && (
          <Text style={[styles.power, { color: colors.primary }]}>
            {device.currentPower.toFixed(1)} W
          </Text>
        )}
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {device.todayUsage.toFixed(2)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            kWh hari ini
          </Text>
        </View>
        <View
          style={[styles.divider, { backgroundColor: colors.cardBorder }]}
        />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {device.monthUsage.toFixed(1)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            kWh bulan ini
          </Text>
        </View>
        <View
          style={[styles.divider, { backgroundColor: colors.cardBorder }]}
        />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: '#f59e0b' }]}>
            Rp{Math.round(device.cost).toLocaleString('id-ID')}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            estimasi biaya
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 10 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  name: { fontSize: 14, fontWeight: '700', flex: 1 },
  power: { fontSize: 13, fontWeight: '700' },
  stats: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 14, fontWeight: '700' },
  statLabel: { fontSize: 10, marginTop: 2, textAlign: 'center' },
  divider: { width: 1, height: 32 },
});
