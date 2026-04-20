import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { HomeSummary, DeviceSummary } from '@/services/dashboard';
import { AppColors } from '@/theme';
import { DeviceSensorBadge } from './DeviceSensorBadge';
import { RelayDotGrid } from './RelayDotGrid';

type Props = {
  home: HomeSummary;
  colors: AppColors;
  onPress: () => void;
  onDevicePress?: (deviceId: number) => void;
};

// Device types that are primarily relay/actuator (no sensor readings to show)
const RELAY_DEVICE_TYPES = new Set(['LIGHT', 'FAN', 'BELL', 'DOOR', 'OTHER']);

// Device types that have sensor readings
const SENSOR_DEVICE_TYPES = new Set([
  'SENSOR_NODE',
  'ENERGY_MONITOR',
  'POWER_METER',
]);

function isRelayDevice(device: DeviceSummary): boolean {
  // If it has no sensor readings and is a relay-type device
  if (RELAY_DEVICE_TYPES.has(device.deviceType)) return true;
  // If it's not a known sensor type and has no readings, treat as relay
  if (
    !SENSOR_DEVICE_TYPES.has(device.deviceType) &&
    (!device.sensorReadings || device.sensorReadings.length === 0)
  ) {
    return true;
  }
  return false;
}

export const HomeCard = ({ home, colors, onPress, onDevicePress }: Props) => {
  const allDevices = home.devices ?? [];

  const sensorDevices = allDevices.filter(d => !isRelayDevice(d));
  const relayDevices = allDevices.filter(d => isRelayDevice(d));

  const hasDevices = allDevices.length > 0;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.cardBorder },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View
          style={[styles.iconWrap, { backgroundColor: `${colors.primary}15` }]}
        >
          <Icon name="home" size={22} color={colors.primary} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {home.name}
          </Text>
          {home.city && (
            <Text style={[styles.city, { color: colors.textMuted }]}>
              {home.city}
            </Text>
          )}
        </View>
        <View
          style={[styles.roleBadge, { backgroundColor: `${colors.primary}15` }]}
        >
          <Text style={[styles.roleText, { color: colors.primary }]}>
            {home.roleInHome}
          </Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <View style={[styles.statDot, { backgroundColor: '#10b981' }]} />
          <Text style={[styles.statValue, { color: colors.text }]}>
            {home.devicesOnline}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            online
          </Text>
        </View>
        <View
          style={[styles.divider, { backgroundColor: colors.cardBorder }]}
        />
        <View style={styles.stat}>
          <View
            style={[styles.statDot, { backgroundColor: colors.textMuted }]}
          />
          <Text style={[styles.statValue, { color: colors.text }]}>
            {home.devicesOffline}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            offline
          </Text>
        </View>
        {home.openAlarms > 0 && (
          <>
            <View
              style={[styles.divider, { backgroundColor: colors.cardBorder }]}
            />
            <View style={styles.stat}>
              <Icon name="alert-circle" size={12} color="#ef4444" />
              <Text style={[styles.statValue, { color: '#ef4444' }]}>
                {home.openAlarms}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                alarm
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Device sections */}
      {hasDevices && (
        <View
          style={[styles.devicesSection, { borderTopColor: colors.cardBorder }]}
        >
          {/* Sensor devices */}
          {sensorDevices.length > 0 && (
            <View style={styles.deviceGroup}>
              <View style={styles.groupHeader}>
                <Icon name="chip" size={11} color={colors.textMuted} />
                <Text style={[styles.groupLabel, { color: colors.textMuted }]}>
                  SENSOR
                </Text>
              </View>
              {sensorDevices.map(device => (
                <DeviceSensorBadge
                  key={device.id}
                  device={device}
                  colors={colors}
                  onPress={() => onDevicePress?.(device.id)}
                />
              ))}
            </View>
          )}

          {/* Relay / actuator devices */}
          {relayDevices.length > 0 && (
            <View
              style={[
                styles.deviceGroup,
                sensorDevices.length > 0 && styles.deviceGroupSpaced,
              ]}
            >
              <View style={styles.groupHeader}>
                <Icon name="toggle-switch" size={11} color={colors.textMuted} />
                <Text style={[styles.groupLabel, { color: colors.textMuted }]}>
                  AKTUATOR
                </Text>
              </View>
              {relayDevices.map(device => (
                <RelayDotGrid
                  key={device.id}
                  device={device}
                  colors={colors}
                  onPress={() => onDevicePress?.(device.id)}
                />
              ))}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700' },
  city: { fontSize: 12, marginTop: 2 },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  roleText: { fontSize: 10, fontWeight: '700' },
  stats: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statDot: { width: 6, height: 6, borderRadius: 3 },
  statValue: { fontSize: 14, fontWeight: '700' },
  statLabel: { fontSize: 11 },
  divider: { width: 1, height: 16 },

  // Device sections
  devicesSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 6,
  },
  deviceGroup: { gap: 6 },
  deviceGroupSpaced: { marginTop: 10 },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  groupLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});
