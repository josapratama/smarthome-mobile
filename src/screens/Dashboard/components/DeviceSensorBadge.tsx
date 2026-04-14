import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AppColors } from '@/theme';
import { DeviceSummary } from '@/services/dashboard';

type Props = {
  device: DeviceSummary;
  colors: AppColors;
  onPress: () => void;
};

type BadgeConfig = {
  icon: string;
  color: string;
  label: string;
  alert?: boolean;
};

function getBadgeConfig(device: DeviceSummary): BadgeConfig {
  const reading = (metric: string) =>
    device.sensorReadings.find(r => r.metric === metric);

  switch (device.deviceType) {
    case 'ENERGY_MONITOR': {
      const power = reading('power');
      return {
        icon: 'lightning-bolt',
        color: '#f97316',
        label:
          power?.valueNum != null ? `${power.valueNum.toFixed(1)} W` : '— W',
      };
    }
    case 'SENSOR_NODE': {
      // Gas sensor (MQ2)
      const gas = reading('gas_ppm');
      if (gas) {
        const ppm = gas.valueNum ?? 0;
        const danger = ppm > 300;
        return {
          icon: danger ? 'alert-circle' : 'molecule-co2',
          color: danger ? '#ef4444' : '#10b981',
          label: `${ppm.toFixed(0)} ppm`,
          alert: danger,
        };
      }
      // Flame sensor
      const flame = reading('flame');
      if (flame) {
        const detected = (flame.valueNum ?? 0) > 0;
        return {
          icon: detected ? 'fire-alert' : 'fire-off',
          color: detected ? '#ef4444' : '#10b981',
          label: detected ? 'Api terdeteksi' : 'Aman',
          alert: detected,
        };
      }
      // Ultrasonic (trash level)
      const dist = reading('distance_cm');
      if (dist) {
        const pct = Math.min(100, Math.max(0, 100 - (dist.valueNum ?? 100)));
        const full = pct >= 80;
        return {
          icon: full ? 'delete-alert' : 'delete-outline',
          color: full ? '#f59e0b' : '#10b981',
          label: `${pct.toFixed(0)}% penuh`,
          alert: full,
        };
      }
      // Temperature
      const temp = reading('temperature');
      if (temp) {
        return {
          icon: 'thermometer',
          color: '#3b82f6',
          label: `${temp.valueNum?.toFixed(1) ?? '—'}°C`,
        };
      }
      return { icon: 'chip', color: '#64748b', label: 'Sensor' };
    }
    default:
      return { icon: 'devices', color: '#64748b', label: device.deviceType };
  }
}

export const DeviceSensorBadge = ({ device, colors, onPress }: Props) => {
  const cfg = getBadgeConfig(device);
  const isOffline = !device.status;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.badge,
        {
          backgroundColor: isOffline
            ? `${colors.cardBorder}80`
            : `${cfg.color}15`,
          borderColor: isOffline ? colors.cardBorder : `${cfg.color}40`,
        },
      ]}
    >
      <Icon
        name={cfg.icon}
        size={13}
        color={isOffline ? colors.textMuted : cfg.color}
      />
      <View style={styles.textWrap}>
        <Text
          style={[
            styles.name,
            { color: isOffline ? colors.textMuted : colors.text },
          ]}
          numberOfLines={1}
        >
          {device.deviceName}
        </Text>
        <Text
          style={[
            styles.value,
            { color: isOffline ? colors.textMuted : cfg.color },
          ]}
        >
          {isOffline ? 'Offline' : cfg.label}
        </Text>
      </View>
      {cfg.alert && !isOffline && <View style={styles.alertDot} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  textWrap: { flex: 1 },
  name: { fontSize: 10, fontWeight: '600' },
  value: { fontSize: 11, fontWeight: '700' },
  alertDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ef4444',
  },
});
