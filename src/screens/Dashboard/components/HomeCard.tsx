import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { HomeSummary } from '@/services/dashboard';
import { AppColors } from '@/theme';
import { DeviceSensorBadge } from './DeviceSensorBadge';

type Props = {
  home: HomeSummary;
  colors: AppColors;
  onPress: () => void;
  onDevicePress?: (deviceId: number) => void;
};

export const HomeCard = ({ home, colors, onPress, onDevicePress }: Props) => {
  const sensorDevices = home.devices ?? [];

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

      {/* Sensor device badges */}
      {sensorDevices.length > 0 && (
        <View style={[styles.sensors, { borderTopColor: colors.cardBorder }]}>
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
  sensors: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'transparent',
  },
});
